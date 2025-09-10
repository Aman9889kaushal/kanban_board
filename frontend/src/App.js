import React, {useEffect} from 'react';
import Board from './components/Board';
import { initSocket } from './socket';

function App(){
  useEffect(()=>{ initSocket(); }, []);
  return <div className="app"><header><h1>Project Board</h1><p className="sub">Jira-style clean Kanban (DnD improved)</p></header><Board /></div>;
}
export default App;
