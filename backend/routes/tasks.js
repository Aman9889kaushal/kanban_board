const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

router.get('/get', async (req,res) => {
  try {
    const tasks = await Task.find().sort({order:1, createdAt:1});
    res.json(tasks);
  } catch(err){ res.status(500).json({error: err.message}); }
});

router.post('/add', async (req,res) => {
  try{
    const data = req.body;
    const max = await Task.find({status:data.status||'todo'}).sort({order:-1}).limit(1);
    const order = max.length ? (max[0].order || 0) + 1 : 0;
    const task = new Task({...data, order});
    await task.save();
    req.io.emit('task_added', task);
    res.json(task);
  }catch(err){ res.status(500).json({error: err.message}); }
});

router.put('/update/:id', async (req,res) => {
  try{
    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {new:true});
    req.io.emit('task_updated', updated);
    res.json(updated);
  }catch(err){ res.status(500).json({error: err.message}); }
});

router.delete('/delete/:id', async (req,res) => {
  try{
    const removed = await Task.findByIdAndDelete(req.params.id);
    req.io.emit('task_deleted', {id: req.params.id});
    res.json({id: req.params.id});
  }catch(err){ res.status(500).json({error: err.message}); }
});

router.get('/get/:id', async (req,res) => {
  try{
    const t = await Task.findById(req.params.id);
    if(!t) return res.status(404).json({error: 'Not found'});
    res.json(t);
  }catch(err){ res.status(500).json({error: err.message}); }
});

router.get('/status', (req,res) => {
  res.json(['todo','inprogress','done']);
});

router.put('/update-status/:id', async (req,res) => {
  try{
    const { status, order } = req.body;
    const t = await Task.findById(req.params.id);
    if(!t) return res.status(404).json({error:'Not found'});
    if(status !== undefined) t.status = status;
    if(order !== undefined) t.order = order;
    await t.save();
    req.io.emit('task_moved', t);
    res.json(t);
  }catch(err){ res.status(500).json({error: err.message}); }
});

module.exports = router;
