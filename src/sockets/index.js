import { Server } from 'socket.io';

let ioInstance;

function setupSockets(server) {
    const io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected to Socket.IO: ${socket.id}`);

        // Client will emit 'join' with their specific userId to join a specific room
        socket.on('join', (userId) => {
            if (userId) {
                socket.join(userId);
                console.log(`Socket ${socket.id} joined room ${userId}`);
            }
        });

        socket.on('disconnect', () => {
            console.log(`Socket disconnected: ${socket.id}`);
        });
    });

    ioInstance = io;
    return io;
}

function getIO() {
    if (!ioInstance) {
        throw new Error('Socket.IO is not initialized!');
    }
    return ioInstance;
}

export {
    setupSockets,
    getIO
};
