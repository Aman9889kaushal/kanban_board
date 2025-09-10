import React, {useEffect, useState, useCallback} from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useSelector, useDispatch } from 'react-redux';
import { fetchTasks, updateStatus, deleteTask } from '../store/tasksSlice';
import TaskModal from './TaskModal';
import './board.css';

const statuses = [{id:'todo', title:'TO DO'},{id:'inprogress', title:'IN PROGRESS'},{id:'done', title:'DONE'}];

function Board(){
  const dispatch = useDispatch();
  const tasks = useSelector(s => s.tasks.items);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(()=>{ dispatch(fetchTasks()); }, [dispatch]);

  const openNew = ()=>{ setEditing(null); setModalOpen(true); };
  const openEdit = (task)=>{ setEditing(task); setModalOpen(true); };

  const grouped = useCallback(() => {
    const map = { todo:[], inprogress:[], done:[] };
    (tasks||[]).forEach(t=>{
      map[t.status] = map[t.status] || [];
      map[t.status].push(t);
    });
    Object.keys(map).forEach(k=> map[k].sort((a,b)=>(a.order||0)-(b.order||0)));
    return map;
  }, [tasks]);

  const onDragEnd = async (result)=>{
    const { destination, source, draggableId } = result;
    if(!destination) return;
    if(destination.droppableId === source.droppableId && destination.index===source.index) return;

    const src = source.droppableId;
    const dst = destination.droppableId;

    const groups = grouped();
    const srcIds = groups[src].map(t=>String(t._id));
    const dstIds = groups[dst].map(t=>String(t._id));

    const [moved] = srcIds.splice(source.index,1);
    dstIds.splice(destination.index,0,moved);

    // Update destination orders and status
    for(let i=0;i<dstIds.length;i++){
      const id = dstIds[i];
      const task = tasks.find(t=>String(t._id)===String(id));
      if(!task) continue;
      if(task.status !== dst || (task.order||0) !== i){
        dispatch(updateStatus(id, { status: dst, order: i }));
      }
    }

    // Update source orders (if different)
    for(let i=0;i<srcIds.length;i++){
      const id = srcIds[i];
      const task = tasks.find(t=>String(t._id)===String(id));
      if(!task) continue;
      if((task.order||0) !== i){
        dispatch(updateStatus(id, { status: src, order: i }));
      }
    }
  };

  const handleDelete = (id)=> dispatch(deleteTask(id));

  return (
    <div className="board-wrap">
      <div className="board-actions">
        <div className="left">
          <button className="btn ghost" onClick={openNew}>+ New Task</button>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="columns" role="list">
          {statuses.map(s=>(
            <Droppable droppableId={s.id} key={s.id}>
              {(provided, snapshot)=>(
                <div className={`column ${snapshot.isDraggingOver? 'over':''}`} ref={provided.innerRef} {...provided.droppableProps}>
                  <div className="column-header"><h3>{s.title}</h3><span className="count">{tasks.filter(t=>t.status===s.id).length}</span></div>
                  <div className="column-body">
                    {grouped()[s.id].map((task, index)=> (
                      <Draggable draggableId={String(task._id)} index={index} key={task._id}>
                        {(prov, snap)=>(
                          <div className={`task ${snap.isDragging? 'dragging':''}`} ref={prov.innerRef} {...prov.draggableProps}>
                            <div className="task-top">
                              <div className="drag-handle" {...prov.dragHandleProps} title="Drag">⋮⋮</div>
                              <div className="task-main" onDoubleClick={()=> openEdit(task)}>
                                <div className="task-row">
                                  <div>
                                    <div className="task-title">{task.title}</div>
                                    {task.description && <div className="task-desc">{task.description}</div>}
                                  </div>
                                  <div className="meta">
                                    {task.labels && task.labels.map((l,i)=>(<span className={`label`} key={i}>{l}</span>))}
                                    <div className="avatar">{task.assignee ? (task.assignee.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()) : ''}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="task-footer">
                              <div className="left"><small>#{task._id && String(task._id).slice(0,6)}</small></div>
                              <div className="right">
                                <button className="link" onClick={()=> openEdit(task)}>Edit</button>
                                <button className="link danger" onClick={()=> handleDelete(task._id)}>Delete</button>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {modalOpen && <TaskModal onClose={()=> setModalOpen(false)} task={editing} />}
    </div>
  );
}

export default Board;
