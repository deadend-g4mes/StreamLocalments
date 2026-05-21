from twitchAPI.twitch import Twitch
from twitchAPI.oauth import UserAuthenticator
from twitchAPI.type import AuthScope, ChatEvent
from twitchAPI.chat import Chat, EventData, ChatEvent, ChatMessage, LeftEvent, ChatCommand
from twitchAPI.eventsub.websocket import EventSubWebsocket
from twitchAPI.object.eventsub import ChannelPointsCustomRewardRedemptionAddEvent
import os


class TwitchClient():
    def __init__(self, socket, secret, id, btoken, bfresh, brtoken, bresh):
        self.app_secret = secret
        self.app_id = id
        self.bot_token = btoken
        self.bot_refresh = bfresh
        self.broadcaster_token = brtoken
        self.broadcaster_refresh = bresh
        self.eventsub: EventSubWebsocket
        self.socket = socket
        self.user_scope = [AuthScope.CHANNEL_BOT]
        self.username

    async def setup_app(self, app_id, app_secret):
        self.app_id = app_id
        self.app_secret = app_secret

    async def bot_login(self):
        self.twitch = await Twitch(self.app_id, self.app_secret)
        #auth = UserAuthenticator(self.twitch, self.user_scope)
        #self.bot_token, self.bot_refresh = await auth.authenticate()
        await self.twitch.set_user_authentication(self.bot_token, self.user_scope, self.bot_refresh)

    async def broadcaster_login(self):
        self.subtwitch = await Twitch(self.app_id, self.app_secret)
        auth = UserAuthenticator(self.twitch, self.user_scope)
        self.broadcaster_token, self.broadcaster_refresh = await auth.authenticate()
        await self.subtwitch.set_user_authentication(self.rattman_token, self.user_scope, self.broadcaster_refresh)
    
    async def run(self):
        self.chat = await Chat(self.twitch)

        self.broadcaster_id = self.twitch.get_users(logins=['rattmanthestupid'])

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
            
        async def newrewardadded(event: ChannelPointsCustomRewardRedemptionAddEvent):
            data = event.event
            data.reward.id
            data.reward.title

        self.chat.start()

        self.chat.register_event(ChatEvent.READY, on_ready)

        self.chat.register_event(ChatEvent.MESSAGE, on_message)

        self.chat.register_event(ChatEvent.LEFT, on_left)

        self.eventsub.start()

        await self.eventsub.listen_channel_points_custom_reward_add(self.broadcaster_id, newrewardadded)

    async def createchatcommand(self, cmd, callback):
        self.chat.register_command(cmd, callback)

    async def createcustomreward(self, cmd, callback, title):
        await self.eventsub.listen_channel_points_custom_reward_redemption_add()
    
    async def terminate(self):
        self.chat.stop()
        await self.eventsub.stop()
        await self.twitch.close()
        await self.subtwitch.close()
    