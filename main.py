from socketioserver import SocketServer
import asyncio
from twitch import TwitchClient
import threading
import os
from dotenv import load_dotenv

async def main():
    load_dotenv()
    server = SocketServer('127.0.0.1', 6969)
    
    server_thread = threading.Thread(target=server.start_server, daemon=True)

    server_thread.start()

    twitch = TwitchClient(server, os.getenv("app_secret"), os.getenv("app_id"), os.getenv("neuron_token"), os.getenv("neuron_refresh"), os.getenv("rattman_token"), os.getenv("rattman_token"))

    server.twitch = twitch

    await twitch.bot_login()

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