import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';

export default function NotFoundPage(){
 const {t}=useTranslation();
 return <main id="main-content" className="home-page route-fallback" tabIndex={-1}>
  <h1>{t('navigation.not_found_title')}</h1>
  <p>{t('navigation.not_found_description')}</p>
  <Link to="/home">{t('navigation.return_to_index')}</Link>
 </main>;
}
