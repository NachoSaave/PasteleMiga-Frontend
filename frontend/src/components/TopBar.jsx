import { formatPrecio } from '../utils/format';
import { ENVIO_GRATIS_DESDE } from '../utils/pricing';

export default function TopBar() {
  return (
    <div className="topbar">
      <span>Hecho a mano, entregado con cariño.</span>
      <span>Envío gratis en pedidos desde {formatPrecio(ENVIO_GRATIS_DESDE)}</span>
    </div>
  );
}
