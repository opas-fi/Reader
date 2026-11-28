import {Component} from 'react';
import type {ReactNode} from 'react';
import i18n from '../i18n';

export default class ReaderErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 override state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 override render(){
  if(!this.state.failed)return this.props.children;
  return <main id="main-content" tabIndex={-1} className="state-msg reader-recovery">
   <p role="status">{i18n.t('common.reader_recovery')}</p>
   <div className="reader-recovery-actions">
    <button autoFocus onClick={()=>this.setState({failed:false})}>{i18n.t('page_reader.retry')}</button>
    <a href="#/home" onClick={event=>{event.preventDefault();window.location.hash='/home';this.setState({failed:false});}}>{i18n.t('nav.chapters')}</a>
   </div>
  </main>;
 }
}
