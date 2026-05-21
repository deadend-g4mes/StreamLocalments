from aiohttp import web
from aiohttp.web import GracefulExit
import socketio

class SocketServer:
    def __init__(self, host, port):
        self.host = host
        self.port = port
        self.twitch = None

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

    async def connect_broadcaster(self):
        await self.twitch.broadcaster_login()

    async def connect_broadcaster(self):
        await self.twitch.bot_login()

    async def setdata(self):
        pass

    async def getdata(self):
        pass

    async def createchatcommand(self, data):
        self.twitch.createcreatechatcommand(data.cmd, data.callback)

    def stop_server(self):
        raise GracefulExit
