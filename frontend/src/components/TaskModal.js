import React, {useState} from 'react';
import { useDispatch } from 'react-redux';
import { addTask, updateTask } from '../store/tasksSlice';

const defaultLabels = ['High','Medium','Low','Bug','Enhancement'];

export default function TaskModal({onClose, task}){
  const dispatch = useDispatch();
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState(task?.status || 'todo');
  const [assignee, setAssignee] = useState(task?.assignee || '');
  const [labels, setLabels] = useState(task?.labels || []);

  const toggleLabel = (label)=>{
    if(labels.includes(label)) setLabels(labels.filter(l=>l!==label));
    else setLabels([...labels, label]);
  };

  const save = ()=>{
    if(!title.trim()) return alert('Title required');
    const payload = { title, description, status, assignee, labels };
    if(task){
      dispatch(updateTask(task._id, payload));
    } else {
      dispatch(addTask(payload));
    }
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>{task? 'Edit Task':'New Task'}</h3>
        <label>Title</label>
        <input value={title} onChange={e=>setTitle(e.target.value)} />
        <label>Description</label>
        <textarea value={description} onChange={e=>setDescription(e.target.value)} />
        <label>Assignee (name)</label>
        <input value={assignee} onChange={e=>setAssignee(e.target.value)} placeholder="e.g. Aman Kaushal" />
        <label>Labels</label>
        <div className="labels-row">
          {defaultLabels.map(l=>(
            <button key={l} className={`chip ${labels.includes(l)? 'active':''}`} onClick={()=> toggleLabel(l)}>{l}</button>
          ))}
        </div>
        <label>Status</label>
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="todo">To Do</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <div className="modal-actions">
          <button className="btn" onClick={save}>{task? 'Save':'Create'}</button>
          <button className="btn ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
