import { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, BatteryCharging, Bath, Camera, CircleDot, CloudSun, Fan, House, LampCeiling, Lightbulb, Maximize, Music2, Pause, Play, Power, PowerOff, Tv, type LucideIcon } from 'lucide-react';
import { dashboardTabs, dockStyles, GlassDock, rooms } from '../features/glass-dock/dock';
import './preview.css';

type Device = { id: string; name: string; icon: LucideIcon; initial?: boolean; light?: boolean };
function light(id: string, name: string, icon = Lightbulb, initial = false): Device { return { id, name, icon, initial, light: true }; }
const devices: Device[][] = [
  [light('central-sala', 'Central Sala', Lightbulb, true), light('spot', 'Spot Painel', LampCeiling), light('varanda', 'Varanda Sala'), light('led', 'Led TV', Lightbulb, true), light('arvore', 'Árvore de Natal'), { id: 'tv-sala', name: 'TV Sala', icon: Tv }, { id: 'spotify', name: 'Spotify', icon: Music2 }],
  [light('central-suite', 'Central Quarto'), light('banheiro-suite', 'Banheiro Suíte', Bath), { id: 'fan', name: 'Ventilador Suíte', icon: Fan }, { id: 'tv-suite', name: 'TV Suíte', icon: Tv }, { id: 'alexa', name: 'Alexa', icon: Music2 }],
  [light('central-hall', 'Central Hall')],
  [light('central-cozinha', 'Central Cozinha', LampCeiling)],
  [light('banheiro-social', 'Banheiro Social', Bath)],
];
const allDevices = devices.flat();
const simulatedTime = '19:42';

export default function Index() {
  const [active, setActive] = useState(0);
  const [demo, setDemo] = useState(false);
  const [demoActive, setDemoActive] = useState(0);
  const [states, setStates] = useState(() => Object.fromEntries(allDevices.map(item => [item.id, !!item.initial])));
  const [masterStatus, setMasterStatus] = useState('');
  const [judite, setJudite] = useState<'base' | 'limpando' | 'pausada'>('base');
  const TabIcon = dashboardTabs[active].icon;
  function renderDevice({ id, name, icon: Icon, light: isLight }: Device) {
    return <button type="button" className={`preview-device${isLight ? ' preview-light' : ''}`} aria-pressed={states[id]} key={id} onClick={() => setStates(prev => ({ ...prev, [id]: !prev[id] }))}>
      <span className="preview-device-icon"><Icon size={19} strokeWidth={1.7} /></span><span className="preview-device-info"><b>{name}</b><small>{states[id] ? 'Ligado' : 'Desligado'}</small></span><span className={isLight ? 'preview-light-dot' : 'preview-switch'} aria-hidden="true" />
    </button>;
  }
  function renderRoom(index: number, showHeading: boolean) {
    const room = rooms[index];
    const Icon = room.icon;
    const lighting = devices[index].filter(item => item.light);
    const others = devices[index].filter(item => !item.light);
    return <section className="preview-room-group" aria-label={room.label} key={room.id}>
      {showHeading && <h3 className="preview-room-group-title"><Icon size={17} strokeWidth={1.75} />{room.label}</h3>}
      {lighting.length > 0 && <div className="preview-lights" role="group" aria-label="Iluminação">{lighting.map(renderDevice)}</div>}
      {others.length > 0 && <div className="preview-grid">{others.map(renderDevice)}</div>}
      {room.id === 'banheiro' && <div className="preview-specials">
        <article className="preview-special" aria-label="Câmera"><span className="preview-device-icon"><Camera size={19} /></span><div><h4>Câmera</h4><p>Sem transmissão na prévia</p></div></article>
        <article className="preview-special preview-judite" aria-label="Judite, robô aspirador">
          <span className="preview-device-icon"><CircleDot size={21} /></span>
          <div className="preview-judite-info"><h4>Judite</h4><p>Robô aspirador · <span role="status">{({ base: 'Na base', limpando: 'Limpando', pausada: 'Pausada' })[judite]}</span></p></div>
          <span className="preview-battery"><BatteryCharging size={15} aria-hidden="true" /> 85%</span>
          <div className="preview-vacuum-actions">
            <button type="button" onClick={() => setJudite(judite === 'limpando' ? 'pausada' : 'limpando')}>{judite === 'limpando' ? <><Pause size={14} /> Pausar</> : <><Play size={14} /> {judite === 'pausada' ? 'Retomar' : 'Iniciar limpeza'}</>}</button>
            <button type="button" onClick={() => setJudite('base')} disabled={judite === 'base'}><House size={14} /> Voltar à base</button>
          </div>
        </article>
      </div>}
    </section>;
  }
  useEffect(() => {
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setDemo(false); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  function master(state: boolean) {
    setStates(Object.fromEntries(allDevices.map(item => [item.id, state])));
    setMasterStatus(state ? 'Controles simulados ligados.' : 'Controles simulados desligados.');
  }
  return <div className="ha-preview">
    <style>{dockStyles}</style>
    {demo ? <div className="preview-effect">
      <button autoFocus className="preview-return" onClick={() => setDemo(false)}><ArrowLeft size={16} /> Voltar ao painel</button>
      <GlassDock demo active={demoActive} onSelect={setDemoActive} />
    </div> : <>
      <header className="preview-top">
        <div className="preview-brand"><span className="preview-mark"><House size={19} strokeWidth={1.75} /></span><div><strong>HOME</strong><small>HOME ASSISTANT</small></div></div>
        <div className="preview-tools">
          <button className="preview-effect-button" onClick={() => setDemo(true)}><Maximize size={15} /><span>Só o efeito</span></button>
          <a className="preview-download" href="/ha-downloads/home-assistant-vidro.zip" download><ArrowDownToLine size={16} /><span>Baixar pacote</span></a>
        </div>
      </header>
      <main className="preview-main">
        <div className="preview-masthead">
          <div><div className="preview-kicker"><i /> PRÉVIA INTERATIVA</div><h1>Apartamento <span className="preview-apartment-number">401</span></h1><p>Controle seus cômodos em um só lugar.</p></div>
          <div className="preview-weather"><CloudSun size={33} strokeWidth={1.4} /><div><time>{simulatedTime}</time><span>24 °C · Parcialmente nublado</span></div></div>
        </div>
        <div className="preview-master"><span>CONTROLES GERAIS</span><div><button onClick={() => master(false)}><PowerOff size={15} /> Master OFF</button><button onClick={() => master(true)}><Power size={15} /> Master ON</button></div></div>
        <div role="status" className="preview-sr">{masterStatus}</div>
        <section role="tabpanel" aria-label={dashboardTabs[active].label} className="preview-rooms" key={active}>
          <div className="preview-room-title"><TabIcon size={24} strokeWidth={1.7} /><h2>{dashboardTabs[active].label}</h2><span>{active === 0 ? 'TODOS OS CÔMODOS' : `${String(active).padStart(2, '0')} / 05`}</span></div>
          {active === 0 ? rooms.map((_, index) => renderRoom(index, true)) : renderRoom(active - 1, false)}
        </section>
        <div className="preview-note">Os estados dos dispositivos nesta prévia são simulados. <a href="/ha-downloads/INSTALACAO.txt" target="_blank" rel="noreferrer">Como instalar <ArrowUpRight size={12} /></a></div>
      </main>
      <footer className="preview-dock"><GlassDock active={active} onSelect={setActive} /></footer>
    </>}
  </div>;
}
