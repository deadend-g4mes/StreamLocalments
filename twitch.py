from twitchAPI.twitch import Twitch
from twitchAPI.oauth import UserAuthenticator
from twitchAPI.type import AuthScope, ChatEvent
from twitchAPI.chat import Chat, EventData, ChatEvent, ChatMessage, LeftEvent, ChatCommand
from twitchAPI.eventsub.websocket import EventSubWebsocket
from twitchAPI.object.eventsub import ChannelPointsCustomRewardRedemptionAddEvent, ChannelPointsCustomRewardRedemptionData
import os
from dotenv import load_dotenv


class TwitchClient():
    def __init__(self, socket):
        load_dotenv()
        self.app_secret = os.getenv("app_secret")
        self.app_id = os.getenv("app_id")
        self.neuron_token = os.getenv("neuron_token")
        self.neuron_refresh = os.getenv("neuron_refresh")
        self.rattman_token = os.getenv("rattman_token")
        self.rattman_refresh = os.getenv("rattman_refresh")
        self.eventsub: EventSubWebsocket
        self.socket = socket
    
    async def run(self):
        self.twitch = await Twitch(self.app_id, self.app_secret)
        await self.twitch.set_user_authentication(self.neuron_token, [AuthScope.CHAT_READ, AuthScope.CHAT_EDIT], self.neuron_refresh)
        self.chat = await Chat(self.twitch)

        self.subtwitch = await Twitch(self.app_id, self.app_secret)
        await self.subtwitch.set_user_authentication(self.rattman_token, [AuthScope.CHANNEL_MANAGE_REDEMPTIONS], self.rattman_refresh)
        self.eventsub = EventSubWebsocket(self.subtwitch)

        async def on_ready(ready_event: EventData):
            print("Bot is ready, joining channels!")
            await self.chat.join_room("rattmanthestupid")

        async def on_message(msg_event: ChatMessage):
            await self.socket.twitch_message(msg_event.text, msg_event.user.name, msg_event.user.badges)

        async def on_left(event: LeftEvent):
            print("Left channel:", event.channel.name)

        async def wheel_spin(event: ChannelPointsCustomRewardRedemptionAddEvent):
            await self.socket.wheel_spin()

        async def add_segment(event: ChannelPointsCustomRewardRedemptionAddEvent):
            data = event.event
            segment_text = data.user_input
            await self.socket.add_segment(segment_text)
        
        async def currentsong(cmd: ChatCommand):
            with open('C:/Users/devis/OneDrive/Documents/OBS Stuff/SongData.txt', 'r') as file:
                content = file.read()
                await cmd.reply(f'The currently playing song is: {content}')

        self.chat.start()

        self.chat.register_event(ChatEvent.READY, on_ready)

        self.chat.register_event(ChatEvent.MESSAGE, on_message)

        self.chat.register_event(ChatEvent.LEFT, on_left)

        self.chat.register_command('currentsong', currentsong)

        self.eventsub.start()

        await self.eventsub.listen_channel_points_custom_reward_redemption_add('1342562838', wheel_spin, '212f40fb-3663-4227-bfda-82b038d8decc')

        await self.eventsub.listen_channel_points_custom_reward_redemption_add('1342562838', add_segment, '2b6704e4-9f6c-4824-8967-8c944e97a35b')
    
    async def terminate(self):
        self.chat.stop()
        await self.eventsub.stop()
        await self.twitch.close()
        await self.subtwitch.close()
    