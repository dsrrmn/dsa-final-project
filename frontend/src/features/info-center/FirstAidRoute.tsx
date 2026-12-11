import { Navigate, useNavigate, useParams } from 'react-router';
import { FIRST_AID_CONTENT } from '../../data/firstAid';
import { ROUTES } from '../../routes';
import { FirstAidModal } from './components/FirstAidModal';
import { useWithBase } from '../../lib/routeBase';

/** /information-center/first-aid/:aid — the procedure panel over the dashboard. */
export function FirstAidRoute() {
  const { aid } = useParams();
  const navigate = useNavigate();
  const withBase = useWithBase();
  const content = FIRST_AID_CONTENT.find((item) => item.id === aid);
  if (!content) return <Navigate to={withBase(ROUTES.infoCenter)} replace />;

  return <FirstAidModal key={content.id} content={content} onClose={() => void navigate(withBase(ROUTES.infoCenter))} />;
}
