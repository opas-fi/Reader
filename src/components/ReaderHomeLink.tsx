import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import ReaderIcon from './ReaderIcon';
export default function ReaderHomeLink({className}:{className:string}){
 const {t}=useTranslation();
 return <Link to="/home" className={'reader-home-link '+className} aria-label={t('nav.home')} title={t('nav.home')}><ReaderIcon name="home"/></Link>;
}
