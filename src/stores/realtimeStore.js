import { computed, reactive } from "vue";

export const investorRoomPrefix = (investorId) => `investor-${investorId || "guest"}-`;
export const investorRoomId = (investorId) => `${investorRoomPrefix(investorId)}admin`;
export const staffInvestorRoomId = (investorId, staffId) => `${investorRoomPrefix(investorId)}staff-${staffId || "support"}`;

const messageReadStorageKey = "admin_message_read_cursors";

const readStoredMessageCursors = () => {
  if (typeof localStorage === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(messageReadStorageKey) || "{}");
  } catch {
    return {};
  }
};

const messageReadCursors = reactive(readStoredMessageCursors());

export const realtimeState = reactive({
  messages: [],
  notifications: [],
  status: "disconnected",
  identity: { id: "", role: "" },
  unreadNotifications: 0,
  unreadMessages: 0,
  sendMessage: null,
});

export const roomMessages = computed(() => realtimeState.messages.filter((item) => item.roomId === "investor-admin"));

const isOwnEvent = (event) => {
  const senderId = String(event.senderId || "");
  return Boolean(senderId && senderId === String(realtimeState.identity.id || ""));
};

const isMessageNotification = (event) => {
  if (!event) return false;
  if (event.roomId || event.senderRole) return true;
  return String(event.title || "").toLowerCase().startsWith("new message from");
};

const appNotifications = (items = []) => items.filter((item) => !isMessageNotification(item));

const messageTime = (message) => Date.parse(message.createdAt || "") || 0;

const persistMessageReadCursors = () => {
  if (typeof localStorage !== "undefined") localStorage.setItem(messageReadStorageKey, JSON.stringify(messageReadCursors));
};

const messageMatchesScope = (message, { roomId, roomPrefix } = {}) => {
  const messageRoomId = String(message.roomId || "");
  if (roomId) return messageRoomId === roomId;
  if (roomPrefix) return messageRoomId.startsWith(roomPrefix);
  return true;
};

export const isMessageRead = (message) => {
  if (isOwnEvent(message)) return true;
  const cursor = Number(messageReadCursors[message.roomId] || 0);
  return Boolean(cursor && messageTime(message) <= cursor);
};

const unreadMessageCount = (messages = realtimeState.messages) => messages.filter((item) => !isOwnEvent(item) && !isMessageRead(item)).length;

export const applyRealtimeEvent = (event) => {
  if (event.type === "snapshot") {
    realtimeState.messages = event.messages || [];
    realtimeState.notifications = appNotifications(event.notifications || []);
    realtimeState.unreadNotifications = realtimeState.notifications.filter((item) => !item.read && !isOwnEvent(item)).length;
    realtimeState.unreadMessages = unreadMessageCount();
    return;
  }
  if (event.type === "message") {
    if (!realtimeState.messages.some((item) => item.id === event.id)) {
      realtimeState.messages.push(event);
      if (!isOwnEvent(event) && !isMessageRead(event)) realtimeState.unreadMessages += 1;
    }
  }
  if (event.type === "notification") {
    if (isMessageNotification(event)) return;
    if (!realtimeState.notifications.some((item) => item.id === event.id)) {
      realtimeState.notifications.unshift(event);
      if (!isOwnEvent(event)) realtimeState.unreadNotifications += 1;
    }
  }
};

export const setRealtimeIdentity = ({ id, role } = {}) => {
  realtimeState.identity = { id: id || "", role: role || "" };
};

export const markMessagesRead = (scope = {}) => {
  const inboundMessages = realtimeState.messages.filter((message) => !isOwnEvent(message) && messageMatchesScope(message, scope));
  const latestByRoom = inboundMessages.reduce((acc, message) => {
    const roomId = message.roomId;
    const time = messageTime(message);
    if (roomId && time > Number(acc[roomId] || 0)) acc[roomId] = time;
    return acc;
  }, {});
  Object.assign(messageReadCursors, latestByRoom);
  persistMessageReadCursors();
  realtimeState.unreadMessages = unreadMessageCount();
};

export const unreadMessagesFor = (scope = {}) => {
  return realtimeState.messages.filter((message) => !isOwnEvent(message) && !isMessageRead(message) && messageMatchesScope(message, scope)).length;
};

export const markNotificationsRead = () => {
  realtimeState.unreadNotifications = 0;
  realtimeState.notifications = realtimeState.notifications.map((item) => ({ ...item, read: true }));
};
