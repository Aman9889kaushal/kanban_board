const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
dotenv.config();
const taskRoutes = require('./routes/tasks');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use((req,res,next) => { req.io = io; next(); });

app.use('/api/tasks', taskRoutes);
app.use('/', taskRoutes);

io.on('connection', (socket) => {
  console.log('client connected', socket.id);
  socket.on('disconnect', ()=> console.log('client disconnected', socket.id));
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> {
    console.log('MongoDB connected');
    server.listen(PORT, ()=> console.log('Server running on', PORT));
  })
  .catch(err => console.error(err));
