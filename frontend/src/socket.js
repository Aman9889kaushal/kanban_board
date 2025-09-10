import { io } from 'socket.io-client';
import store from './store/store';
import { taskAdded, taskUpdated, taskDeleted, taskMoved } from './store/tasksSlice';

let socket;
export const initSocket = () => {
  socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');
  socket.on('connect', ()=> console.log('socket connected', socket.id));
  socket.on('task_added', (task)=> store.dispatch(taskAdded(task)));
  socket.on('task_updated', (task)=> store.dispatch(taskUpdated(task)));
  socket.on('task_deleted', ({id})=> store.dispatch(taskDeleted(id)));
  socket.on('task_moved', (task)=> store.dispatch(taskMoved(task)));
};
