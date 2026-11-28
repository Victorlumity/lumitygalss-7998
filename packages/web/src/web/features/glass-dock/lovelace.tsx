import { createRoot, type Root } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { dashboardTabs, dockStyles, GlassDock, rooms } from './dock';

type CardConfig = { type: string; grid_options?: { columns?: number | string }; [key: string]: unknown };
type NavConfig = { rooms: { name?: string; cards: CardConfig[] }[] };
type Native = HTMLElement & { hass?: unknown; layout?: string };
type HostWindow = Window & { loadCardHelpers?: () => Promise<{ createCardElement: (config: CardConfig) => Native }> };
type StyleList = Record<string, string>[];
function isLighting(config: CardConfig) {
  const entity = String(config.entity ?? '');
  return config.type === 'custom:button-card' && (entity.startsWith('light.') || (entity.startsWith('switch.') && [config.template].flat().includes('luz')));
}

function squareLight(config: CardConfig): CardConfig {
  const current = (config.styles ?? {}) as Record<string, StyleList>;
  const additions: Record<string, StyleList> = {
    card: [{ height: '100%', width: '100%', 'box-sizing': 'border-box', padding: '10px', 'border-radius': '12px' }],
    grid: [{ 'grid-template-areas': '"i" "n" "s"', 'grid-template-columns': 'minmax(0,1fr)', 'grid-template-rows': '1fr min-content min-content', 'row-gap': '3px' }],
    img_cell: [{ 'justify-self': 'start', 'align-self': 'start', width: '34px', height: '34px', 'border-radius': '9px', background: '[[[ return entity?.state === "on" ? "rgba(255,196,108,.16)" : "rgba(128,128,128,.15)"; ]]]' }],
    icon: [{ width: '20px', height: '20px' }],
    name: [{ 'justify-self': 'start', 'text-align': 'left', 'font-size': '12px', 'font-weight': '650', 'line-height': '1.14', 'white-space': 'normal', 'overflow-wrap': 'anywhere' }],
    state: [{ 'justify-self': 'start', 'font-size': '10px', opacity: '.78', 'text-align': 'left' }],
  };
  const styles = { ...current };
  for (const [key, value] of Object.entries(additions)) styles[key] = [...(current[key] ?? []), ...value];
  return { ...config, aspect_ratio: '1/1', layout: 'vertical', show_icon: true, show_name: true, show_state: true, show_label: false, styles };
}
const style = `
:host{display:block;min-width:0;}
.hgd-shell{padding:12px 0 0;min-width:0;font-family:var(--paper-font-body1_-_font-family,inherit);}
.hgd-title{display:flex;align-items:center;gap:10px;font-size:23px;line-height:1.3;margin:0 0 12px;font-weight:600;color:var(--primary-text-color);}
.hgd-room+.hgd-room{margin-top:22px;}
.hgd-room-title{color:var(--primary-text-color);display:flex;align-items:center;gap:8px;font-size:17px;font-weight:600;margin:0 0 9px;}
.hgd-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.hgd-light-grid{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;}
.hgd-light{aspect-ratio:1;min-width:0;}
.hgd-light>button-card{display:block;width:100%;}
.hgd-card{min-width:0;}
.hgd-card.full{grid-column:1/-1;}
.hgd-status{padding:12px;color:var(--secondary-text-color);font-size:14px;}
.hgd-fixed{position:fixed;z-index:4;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(508px,calc(100vw - 30px));pointer-events:none;}
.hgd-fixed .gd-buttons{pointer-events:auto;}
.hgd-buffer{height:clamp(140px,33vw,190px);}
@media(min-width:900px){:host-context(home-assistant[sidebar-docked]) .hgd-fixed{left:calc(50% + var(--mdc-drawer-width,0px)/2);}}
` + dockStyles;

class HomeGlassNav extends HTMLElement {
  private root?: Root;
  private mount: HTMLDivElement;
  private config?: NavConfig;
  private currentHass?: unknown;
  private cards = new Set<Native>();
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    const styles = document.createElement('style');
    styles.textContent = style;
    this.mount = document.createElement('div');
    shadow.append(styles, this.mount);
  }
  setConfig(config: NavConfig) {
    if (!Array.isArray(config?.rooms) || config.rooms.length !== 5 || config.rooms.some(room => !Array.isArray(room?.cards))) {
      throw new Error('Configure cinco cômodos em rooms, cada um com uma lista cards.');
    }
    this.config = config;
    this.paint();
  }
  set hass(value: unknown) {
    this.currentHass = value;
    this.cards.forEach(card => { card.hass = value; });
  }
  bind = (card: Native) => {
    this.cards.add(card);
    if (this.currentHass !== undefined) card.hass = this.currentHass;
  };
  unbind = (card: Native) => this.cards.delete(card);
  connectedCallback() { this.paint(); }
  disconnectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected) { this.root?.unmount(); this.root = undefined; this.cards.clear(); }
    });
  }
  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, min_columns: 12, rows: 'auto' }; }
  private paint() {
    if (!this.isConnected || !this.config) return;
    this.root ??= createRoot(this.mount);
    this.root.render(<LovelaceApp config={this.config} host={this} />);
  }
}

function CardGroup({ cards, host }: { cards: CardConfig[]; host: HomeGlassNav }) {
  const holder = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('Carregando controles…');
  useEffect(() => {
    const container = holder.current;
    if (!container) return;
    let disposed = false;
    const rendered: Native[] = [];
    const load = (window as HostWindow).loadCardHelpers;
    if (!load) { setStatus('Os cartões do Home Assistant não estão disponíveis nesta página.'); return; }
    window.Promise.resolve().then(() => load.call(window)).then(helpers => {
      if (disposed) return;
      let lightGrid: HTMLDivElement | undefined;
      for (const config of cards) {
        const light = isLighting(config);
        if (light && !lightGrid) {
          lightGrid = document.createElement('div');
          lightGrid.className = 'hgd-light-grid';
          lightGrid.setAttribute('role', 'group');
          lightGrid.setAttribute('aria-label', 'Iluminação');
          container.append(lightGrid);
        } else if (!light) {
          lightGrid = undefined;
        }
        const parent = lightGrid ?? container;
        const wrapper = document.createElement('div');
        wrapper.className = light ? 'hgd-light' : 'hgd-card' + (config.grid_options?.columns === 12 || ['vertical-stack', 'picture-entity', 'media-control', 'tile'].includes(config.type) ? ' full' : '');
        try {
          const card = helpers.createCardElement(light ? squareLight(config) : config);
          wrapper.append(card);
          parent.append(wrapper);
          rendered.push(card);
          host.bind(card);
        } catch (error) {
          wrapper.className += ' hgd-status';
          wrapper.textContent = `Não foi possível montar ${config.type}: ${error instanceof Error ? error.message : String(error)}`;
          parent.append(wrapper);
        }
      }
      setStatus(cards.length ? '' : 'Nenhum controle neste cômodo.');
    }).catch(error => { if (!disposed) setStatus(`Não foi possível carregar os cartões: ${String(error)}`); });
    return () => { disposed = true; rendered.forEach(host.unbind); container.replaceChildren(); };
  }, [cards, host]);
  return <>{status && <div className="hgd-status" role="status">{status}</div>}<div className="hgd-cards" ref={holder} /></>;
}

function LovelaceApp({ config, host }: { config: NavConfig; host: HomeGlassNav }) {
  const [active, setActive] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const tab = dashboardTabs[active];
  const Icon = tab.icon;
  function select(index: number) {
    if (index === active) return;
    setActive(index);
    if ((panel.current?.getBoundingClientRect().top ?? 0) < 56) panel.current?.scrollIntoView({ block: 'start' });
  }
  return <div className="hgd-shell">
    <section ref={panel} role="tabpanel" aria-label={tab.label} style={{ scrollMarginTop: '70px' }}>
      <h2 className="hgd-title"><Icon size={23} aria-hidden="true" />{active === 0 ? tab.label : config.rooms[active - 1].name ?? tab.label}</h2>
      {active === 0 ? config.rooms.map((room, index) => {
        const RoomIcon = rooms[index].icon;
        return <section className="hgd-room" key={rooms[index].id} aria-label={room.name ?? rooms[index].label}>
          <h3 className="hgd-room-title"><RoomIcon size={18} aria-hidden="true" />{room.name ?? rooms[index].label}</h3>
          <CardGroup cards={room.cards} host={host} />
        </section>;
      }) : <CardGroup key={tab.id} cards={config.rooms[active - 1].cards} host={host} />}
    </section>
    <div className="hgd-buffer" aria-hidden="true" />
    <div className="hgd-fixed"><GlassDock active={active} onSelect={select} /></div>
  </div>;
}

if (!customElements.get('home-glass-nav')) customElements.define('home-glass-nav', HomeGlassNav);
