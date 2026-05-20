from socketioserver import SocketServer
import asyncio
from twitch import TwitchClient
import threading

async def main():
    server = SocketServer()
    
    server_thread = threading.Thread(target=server.start_server, daemon=True)

    server_thread.start()

    twitch = TwitchClient(server)
    await twitch.run()

    while True:
        try:
            input("Press Enter to stop the server...\n")
        finally:
            print("Terminating Twitch client...")
            await twitch.terminate()
            print("Shutting down server...")
            server.stop_server()
            server_thread.join()
            print("Server shut down. Exiting.")
            sys.exit(0)

        await asyncio.sleep(0.1)

if __name__ == "__main__":
    asyncio.run(main())