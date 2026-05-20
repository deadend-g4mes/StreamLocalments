from aiohttp import web
from aiohttp.web import GracefulExit
import socketio
from dotenv import load_dotenv
import os

class SocketServer:
    def __init__(self):
        load_dotenv()
        self.host = os.getenv("host")
        self.port = int(os.getenv("port"))

    def start_server(self):
        self.sio = socketio.AsyncServer(async_mode='aiohttp', cors_allowed_origins='*')
        self.app = web.Application()
        self.sio.attach(self.app)

        self.sio.event('connect')
        async def connect(sid, environ):
            print('Client connected:', sid)

        self.sio.event('disconnect')
        async def disconnect(sid):
            print('Client disconnected:', sid)

        web.run_app(self.app, host=self.host, port=self.port)

    async def twitch_message(self, message, user, badge):
        await self.sio.emit('twitch_message', {'message': message, 'user': user, 'badges': badge})

    async def wheel_spin(self):
        print('Emitting wheel spin event to clients')
        await self.sio.emit('wheel_spin')
    
    async def add_segment(self, segment):
        print('Emitting add_segment event to clients with segment:', segment)
        await self.sio.emit('add_segment', segment)

    def stop_server(self):
        raise GracefulExit
