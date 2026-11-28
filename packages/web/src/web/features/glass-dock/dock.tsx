import { Bath, BedDouble, Armchair, LampFloor, Refrigerator, LayoutGrid, Search, ChartNoAxesColumnIncreasing, Send, CircleUserRound } from 'lucide-react';
import { useRef, type CSSProperties, type KeyboardEvent } from 'react';

export const general = { id: 'geral', label: 'Geral', short: 'Geral', icon: LayoutGrid };
export const rooms = [
  { id: 'sala', label: 'Sala de TV', short: 'Sala de TV', icon: Armchair },
  { id: 'suite', label: 'Suíte Casal', short: 'Suíte', icon: BedDouble },
  { id: 'hall', label: 'Hall', short: 'Hall', icon: LampFloor },
  { id: 'cozinha', label: 'Cozinha', short: 'Cozinha', icon: Refrigerator },
  { id: 'banheiro', label: 'Banheiro Social', short: 'Banheiro', icon: Bath },
];
export const dashboardTabs = [general, ...rooms];
const original = [
  { id: 'sala', label: 'Dashboard', short: 'Dashboard', icon: LayoutGrid },
  { id: 'suite', label: 'Search', short: 'Search', icon: Search },
  { id: 'hall', label: 'Results', short: 'Results', icon: ChartNoAxesColumnIncreasing },
  { id: 'cozinha', label: 'Send', short: 'Send', icon: Send },
  { id: 'banheiro', label: 'Profile', short: 'Profile', icon: CircleUserRound },
];

export function GlassDock({ active, onSelect, demo = false }: { active: number; onSelect: (item: number) => void; demo?: boolean }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const items = demo ? original : dashboardTabs;
  const count = items.length;
  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const target = ({ ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count, Home: 0, End: count - 1 })[event.key];
    if (target === undefined) return;
    event.preventDefault();
    onSelect(target);
    buttons.current[target]?.focus();
  }
  return <div className="glass-dock" role="tablist" aria-label={demo ? 'Menu de referência' : 'Cômodos'} style={{ '--gd-index': active, '--gd-count': count, '--gd-step': `${100 / count}%`, '--gd-lens-width': `${158.5 / count}%`, '--gd-label-size': demo ? '3cqi' : '2.65cqi' } as CSSProperties}>
    <div className="gd-track" aria-hidden="true" />
    <div className="gd-slot"><div className="gd-lens" aria-hidden="true"><div className="gd-glint" /></div></div>
    <div className="gd-buttons">
      {items.map(({ id, label, short, icon: Icon }, index) => <button key={id} type="button" role="tab" aria-selected={active === index} aria-label={label} tabIndex={active === index ? 0 : -1} ref={node => { buttons.current[index] = node; }} className="gd-button" onClick={() => onSelect(index)} onKeyDown={event => handleKey(event, index)}>
        <Icon className="gd-icon" strokeWidth={1.85} aria-hidden="true" />
        <span className="gd-label" aria-hidden="true">{short}</span>
      </button>)}
    </div>
  </div>;
}

export const dockStyles = `
.glass-dock{width:min(100%,508px);aspect-ratio:508/165;position:relative;isolation:isolate;container-type:inline-size;--gd-gutter:6.8%;font-family:Arial,sans-serif;box-sizing:border-box;}
.gd-track{position:absolute;inset:14.55% 0;border-radius:999px;background:#0b0a0e;box-shadow:0 2px 5px #0a0b1266,0 12px 20px -5px #11172852,inset 0 1px 1px #ffffff12;}
.gd-slot{position:absolute;inset:0 var(--gd-gutter);pointer-events:none;}
.gd-lens{position:absolute;left:calc((var(--gd-index) + .5) * var(--gd-step) - var(--gd-lens-width) / 2);top:0;width:var(--gd-lens-width);height:100%;border-radius:39% / 33%;box-sizing:border-box;overflow:hidden;background:linear-gradient(166deg,#ffffff35 0%,#b1bed01a 29%,#99a5ba07 47%,#ffffff0d 64%,#18192430 99%);-webkit-backdrop-filter:blur(3px) saturate(1.12) brightness(1.14);backdrop-filter:blur(3px) saturate(1.12) brightness(1.14);border:1px solid #d6e1f139;box-shadow:inset 1px 0 1.5px #eef2ff30,inset -1px 0 1px #e0ebfb26,inset 0 0 12px #10152448,0 3px 7px #1618222b;transition:left .56s cubic-bezier(.22,.84,.27,1.09);}
.gd-lens::before,.gd-lens::after{content:'';position:absolute;left:11%;right:11%;height:15.4%;filter:blur(1.15px);pointer-events:none;}
.gd-lens::before{top:-.5%;border-radius:54% 54% 24% 24% / 96% 96% 22% 22%;background:linear-gradient(180deg,#cad4e0e2,#e8eef5ee 88%,#e3e9f1b0);box-shadow:0 1px 3px #e6ecf397,-1px 0 9px #e5e9ef36;}
.gd-lens::after{bottom:-.5%;border-radius:22% 22% 54% 54% / 22% 22% 96% 96%;background:linear-gradient(180deg,#ccd5e3a0,#d3dbe7df 75%,#b1bdcbc4);box-shadow:0 -1px 3px #e1e9f46c;}
.gd-glint{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 1px 2px #f4f7ff9d,inset 0 -1px 2px #f0f5ff38;}
.gd-buttons{position:absolute;inset:14.55% var(--gd-gutter);display:grid;grid-template-columns:repeat(var(--gd-count),minmax(0,1fr));}
.gd-button{position:relative;min-width:0;padding:0;border:0;background:none;border-radius:26px;color:#505057;cursor:pointer;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:color .23s ease;}
.gd-button:hover{color:#94949c;}
.gd-button:focus-visible{outline:2px solid #e5f0ff;outline-offset:-4px;}
.gd-icon{width:5.9cqi;height:5.9cqi;transform:translateY(0);transition:transform .36s cubic-bezier(.2,.7,.2,1),filter .32s;}
.gd-label{position:absolute;top:57.5%;left:50%;font-size:var(--gd-label-size);font-weight:700;line-height:1;white-space:nowrap;opacity:0;transform:translate(-50%,4px);transition:opacity .14s,transform .25s;}
.gd-button[aria-selected=true]{color:#fff;z-index:1;}
.gd-button[aria-selected=true] .gd-icon{transform:translateY(-2.65cqi);filter:drop-shadow(0 0 4px #f2f7ffc4);}
.gd-button[aria-selected=true] .gd-label{opacity:1;transform:translate(-50%,0);transition:opacity .22s .12s,transform .3s .06s;text-shadow:0 0 9px #f3f8ff8c;}
@media(prefers-reduced-motion:reduce){.gd-lens,.gd-button,.gd-icon,.gd-label,.gd-button[aria-selected=true] .gd-label{transition:none;}}
`;
