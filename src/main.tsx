import { createRoot } from 'react-dom/client';
import './styles.css';
const query=new URLSearchParams(location.search);
const {default:Root}=query.has('safe-mode')?await import('./SafeMode'):query.has('nametag-overlay')?await import('./NametagOutput'):query.has('overlay')?await import('./Overlay'):query.has('phone')?await import('./Phone'):await import('./StudioModes');
createRoot(document.getElementById('root')!).render(<Root/>);
