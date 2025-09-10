import { createSlice } from '@reduxjs/toolkit';
import API from '../api';

const initialState = { items: [], loading:false, error:null };

const slice = createSlice({
  name:'tasks',
  initialState,
  reducers:{
    setTasks(state, action){ state.items = action.payload; },
    taskAdded(state, action){ state.items.push(action.payload); },
    taskUpdated(state, action){
      const t = action.payload;
      const idx = state.items.findIndex(i=>i._id===t._id);
      if(idx>-1) state.items[idx]=t;
    },
    taskDeleted(state, action){ state.items = state.items.filter(i=> i._id !== action.payload && i.id !== action.payload); },
    taskMoved(state, action){
      const t = action.payload;
      const idx = state.items.findIndex(i=>i._id===t._id);
      if(idx>-1) state.items[idx]=t;
      else state.items.push(t);
    },
    optimisticAdd(state, action){ state.items.push(action.payload); },
    optimisticUpdate(state, action){
      const { id, changes } = action.payload;
      const idx = state.items.findIndex(i=>i._id===id);
      if(idx>-1) state.items[idx] = {...state.items[idx], ...changes};
    },
    revert(state, action){ state.items = action.payload; }
  }
});

export const { setTasks, taskAdded, taskUpdated, taskDeleted, taskMoved, optimisticAdd, optimisticUpdate, revert } = slice.actions;
export default slice.reducer;

export const fetchTasks = () => async dispatch => {
  try{
    const res = await API.get('/get');
    dispatch(setTasks(res.data));
  }catch(e){ console.error(e); }
};

export const addTask = (task) => async (dispatch, getState) => {
  const prev = getState().tasks.items.slice();
  const temp = {...task, _id: 'temp-'+Date.now()};
  dispatch(optimisticAdd(temp));
  try{
    const res = await API.post('/add', task);
    dispatch(taskAdded(res.data));
  }catch(err){
    console.error(err);
    dispatch(revert(prev));
  }
};

export const updateTask = (id, changes) => async (dispatch, getState) => {
  const prev = getState().tasks.items.slice();
  dispatch(optimisticUpdate({id, changes}));
  try{
    const res = await API.put('/update/'+id, changes);
    dispatch(taskUpdated(res.data));
  }catch(err){
    console.error(err);
    dispatch(revert(prev));
  }
};

export const deleteTask = (id) => async (dispatch, getState) => {
  const prev = getState().tasks.items.slice();
  dispatch(taskDeleted(id));
  try{
    await API.delete('/delete/'+id);
  }catch(err){
    console.error(err);
    dispatch(revert(prev));
  }
};

export const updateStatus = (id, payload) => async (dispatch, getState) => {
  const prev = getState().tasks.items.slice();
  dispatch(optimisticUpdate({id, changes: payload}));
  try{
    const res = await API.put('/update-status/'+id, payload);
    dispatch(taskMoved(res.data));
  }catch(err){
    console.error(err);
    dispatch(revert(prev));
  }
};
