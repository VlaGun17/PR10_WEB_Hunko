import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Клієнт підключився: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Клієнт відключився: ${client.id}`);
  }

  @SubscribeMessage('ping')
  handlePing(@MessageBody() data: string, @ConnectedSocket() client: Socket) {
    client.emit('pong', { message: data, timestamp: new Date().toISOString() });
  }

  @SubscribeMessage('broadcastNotification')
  handleBroadcast(@MessageBody() data: string) {
    this.server.emit('globalAlert', data);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(@MessageBody('roomId') roomId: string, @ConnectedSocket() client: Socket) {
    client.join(roomId);
    client.emit('joined', { status: 'success', roomId });
    console.log(`Клієнт ${client.id} приєднався до кімнати: ${roomId}`);
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(@MessageBody('roomId') roomId: string, @ConnectedSocket() client: Socket) {
    client.leave(roomId);
    client.emit('left', { status: 'success', roomId });
    console.log(`Клієнт ${client.id} вийшов з кімнати: ${roomId}`);
  }

  emitToRoom(roomId: string, event: string, data: any) {
    this.server.to(roomId).emit(event, data);
  }
}
