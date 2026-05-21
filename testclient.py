import socketio
import sys
import asyncio

function = """def test_function():
    print("it's alive!")
    
    """

class SocketIOClient:
    def __init__(self):
        pass

    async def run(self):
        self.client = socketio.Client()

        self.client.connect(url='http://127.0.0.1:6969')

        with open('C:/Users/devis/OneDrive/Documents/VSCode Projects/OBS_Widgets/twitchfunctions.py', 'a') as f:
            f.write(function)
            self.client.emit('createchatcommand', {'cmd': 'test', 'callback': 'test_function'})

    async def disconnect(self):
        self.client.disconnect()


async def main():
    client = SocketIOClient()

    await client.run()

    while True:
        try: 
            input('press enter to stop client')
        finally:
            await client.disconnect()
            sys.exit(0)
        
        await asyncio.sleep(0.1)

if __name__ == "__main__":
    asyncio.run(main())