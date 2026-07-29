<template>
  <main class="flex h-dvh flex-col overflow-hidden bg-stone-50">
    <div class="flex-shrink-0 border-b border-stone-200 bg-white px-6 py-5 lg:px-10">
      <div class="flex items-center justify-between gap-4">
        <h1 class="font-display text-3xl font-light text-stone-900">Messages</h1>
        <button class="btn-gold self-start sm:self-auto" type="button" @click="showCompose = !showCompose">
          <Plus class="h-4 w-4" />
          New chat
        </button>
      </div>
    </div>

    <div class="min-h-0 flex-1 p-0 lg:p-4">
      <section class="grid h-full min-h-0 overflow-hidden bg-white shadow-none lg:grid-cols-[390px_1fr] lg:rounded-[1.5rem] lg:border lg:border-white/90 lg:shadow-[0_18px_50px_rgb(15_23_42_/_0.06)]">
        <aside class="min-h-0 border-stone-100 lg:border-r" :class="selectedInvestor ? 'hidden lg:flex' : 'flex'">
          <div class="flex min-h-0 w-full flex-col">
            <div class="border-b border-stone-100 px-5 py-4">
              <div class="mb-4 flex items-center justify-between gap-4">
                <p class="text-sm font-semibold text-stone-900">Chats</p>
                <span v-if="unreadTotal" class="rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                  {{ unreadTotal }}
                </span>
              </div>

              <div class="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-2">
                <Search class="h-4 w-4 flex-shrink-0 text-stone-400" />
                <input v-model="searchTerm" class="min-w-0 flex-1 bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400" placeholder="Search investors or messages" type="search" />
              </div>

              <div v-if="showCompose" class="mt-3 rounded-2xl border border-stone-200 bg-white p-3">
                <p class="label mb-2">Start conversation</p>
                <div class="grid gap-2">
                  <button
                    v-for="investor in searchableInvestors"
                    :key="investor.id"
                    class="flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-stone-50"
                    type="button"
                    @click="selectConversation(investor.id); showCompose = false"
                  >
                    <span class="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full text-xs font-semibold text-white" :class="avatarClass(investor.id)">{{ initials(investor.name) }}</span>
                    <span class="min-w-0">
                      <span class="block truncate text-sm font-medium text-stone-900">{{ investor.name }}</span>
                      <span class="block truncate text-xs text-stone-500">{{ investor.email }}</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div class="min-h-0 flex-1 overflow-y-auto">
              <button
                v-for="conversation in filteredConversations"
                :key="conversation.investor.id"
                class="flex w-full items-center gap-3 border-b border-stone-100 px-5 py-4 text-left transition hover:bg-stone-50"
                :class="selectedInvestor?.id === conversation.investor.id ? 'border-l-4 border-l-slate-950 bg-stone-50 pl-4' : ''"
                type="button"
                @click="selectConversation(conversation.investor.id)"
              >
                <span class="relative grid h-11 w-11 flex-shrink-0 place-items-center rounded-full text-sm font-semibold text-white" :class="avatarClass(conversation.investor.id)">
                  {{ initials(conversation.investor.name) }}
                  <span class="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white" :class="conversation.online ? 'bg-emerald-500' : 'bg-stone-300'"></span>
                </span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center justify-between gap-3">
                    <span class="truncate text-sm font-semibold text-stone-900">{{ conversation.investor.name }}</span>
                    <span class="flex-shrink-0 text-[10px] text-stone-400">{{ conversation.timeLabel }}</span>
                  </span>
                  <span class="mt-1 flex items-center gap-2">
                    <span class="block min-w-0 flex-1 truncate text-xs" :class="conversation.unreadCount ? 'font-semibold text-stone-900' : 'text-stone-500'">{{ conversation.preview }}</span>
                    <span v-if="conversation.unreadCount" class="grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{{ conversation.unreadCount }}</span>
                  </span>
                </span>
              </button>

              <div v-if="filteredConversations.length === 0" class="px-5 py-12 text-center">
                <MessageCircle class="mx-auto mb-3 h-8 w-8 text-stone-300" />
                <p class="text-sm font-semibold text-stone-900">No matching chats</p>
                <p class="mt-1 text-sm text-stone-500">Try a different investor name, email, or message keyword.</p>
              </div>
            </div>
          </div>
        </aside>

        <div class="min-h-0" :class="selectedInvestor ? 'flex' : 'hidden lg:flex'">
          <section v-if="selectedInvestor" class="flex min-h-0 w-full flex-col">
            <div class="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-4">
              <div class="flex min-w-0 items-center gap-3">
                <button class="icon-btn h-10 w-10 lg:hidden" type="button" title="Back to chats" @click="selectedInvestorId = ''">
                  <ArrowLeft class="h-4 w-4" />
                </button>
                <span class="relative grid h-10 w-10 flex-shrink-0 place-items-center rounded-full text-sm font-semibold text-white" :class="avatarClass(selectedInvestor.id)">
                  {{ initials(selectedInvestor.name) }}
                  <span class="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white" :class="selectedConversation?.online ? 'bg-emerald-500' : 'bg-stone-300'"></span>
                </span>
                <div class="min-w-0">
                  <p class="truncate text-sm font-semibold text-stone-900">{{ selectedInvestor.name }}</p>
                  <p class="truncate text-xs text-stone-500">{{ selectedInvestor.email }} · {{ selectedPresence }}</p>
                </div>
              </div>
              <div class="hidden text-right text-xs text-stone-500 sm:block">
                <p>{{ roomMessages.length }} {{ roomMessages.length === 1 ? "message" : "messages" }}</p>
                <p v-if="selectedConversation?.lastMessage">Last message {{ formatDateTime(selectedConversation.lastMessage.createdAt) }}</p>
              </div>
            </div>

            <div ref="messagesScroller" class="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <div v-for="message in roomMessages" :key="message.id" class="flex" :class="message.senderRole === 'admin' ? 'justify-end' : 'justify-start'">
                <div class="max-w-2xl rounded-3xl px-4 py-3" :class="message.senderRole === 'admin' ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-950'">
                  <p class="text-[11px] font-semibold opacity-70">{{ message.senderName || senderFallback(message) }} · {{ formatDateTime(message.createdAt) }}</p>
                  <p class="mt-1 whitespace-pre-line text-sm leading-relaxed">{{ message.body }}</p>
                  <p v-if="message.senderRole === 'admin'" class="mt-2 flex items-center justify-end gap-1 text-[10px] opacity-70">
                    <component :is="message.id?.startsWith('local_') ? Clock3 : CheckCheck" class="h-3 w-3" />
                    {{ message.id?.startsWith("local_") ? "Sending" : "Sent" }}
                  </p>
                </div>
              </div>

              <div v-if="roomMessages.length === 0" class="grid h-full min-h-[420px] place-items-center px-4 text-center">
                <div class="max-w-md">
                  <MessageCircle class="mx-auto mb-4 h-12 w-12 text-stone-300" />
                  <p class="text-base font-semibold text-stone-900">Start a conversation with {{ selectedInvestor.name }}</p>
                  <p class="mt-2 text-sm leading-6 text-stone-500">Send a welcome note, share a project update, or attach a document reference for this investor.</p>
                  <div class="mt-5 flex flex-wrap justify-center gap-2">
                    <button class="btn-outline min-h-10 px-4 text-[10px]" type="button" @click="useTemplate('Hello, thanks for joining the Redd investor portal. I am available here if you need anything.')">Welcome note</button>
                    <button class="btn-outline min-h-10 px-4 text-[10px]" type="button" @click="useTemplate('Sharing a quick project progress update for your review.')">Progress update</button>
                  </div>
                </div>
              </div>
            </div>

            <form class="border-t border-stone-100 p-4" @submit.prevent="sendMessage">
              <div v-if="selectedAttachments.length" class="mb-3 flex flex-wrap gap-2">
                <span v-for="attachment in selectedAttachments" :key="attachment.id" class="inline-flex max-w-full items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-600">
                  <FileText class="h-3.5 w-3.5 flex-shrink-0" />
                  <span class="truncate">{{ attachment.name }}</span>
                  <button class="text-stone-400 hover:text-red-600" type="button" @click="removeAttachment(attachment.id)">Remove</button>
                </span>
              </div>
              <div class="flex gap-3">
                <button class="btn-outline h-11 w-11 flex-shrink-0 !min-h-11 !p-0" type="button" title="Attach file" @click="attachmentInput?.click()">
                  <Paperclip class="h-4 w-4" />
                </button>
                <input ref="attachmentInput" class="sr-only" type="file" multiple @change="handleAttachmentSelect" />
                <input v-model="draft" class="field" :placeholder="`Message ${selectedInvestor.name}...`" />
                <button class="btn-gold flex-shrink-0 disabled:cursor-not-allowed disabled:opacity-45" type="submit" :disabled="!canSend">
                  <Send class="h-4 w-4" />
                  Send
                </button>
              </div>
              <p v-if="draft.trim()" class="mt-2 text-xs text-stone-400">You are typing...</p>
            </form>
          </section>

          <div v-else class="grid h-full w-full place-items-center px-6 text-center">
            <div class="max-w-sm">
              <MessageCircle class="mx-auto mb-4 h-12 w-12 text-stone-300" />
              <p class="text-base font-semibold text-stone-900">Select or start a chat</p>
              <p class="mt-2 text-sm leading-6 text-stone-500">Pick an investor from the list, search by name, or use New chat to open a conversation.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { ArrowLeft, CheckCheck, Clock3, FileText, MessageCircle, Paperclip, Plus, Search, Send } from "@lucide/vue";
import { state, store } from "../stores/adminStore";
import { investorRoomId, investorRoomPrefix, markMessagesRead, realtimeState, staffInvestorRoomId, unreadMessagesFor } from "../stores/realtimeStore";

const draft = ref("");
const searchTerm = ref("");
const selectedInvestorId = ref("");
const showCompose = ref(false);
const selectedAttachments = ref([]);
const messagesScroller = ref(null);
const attachmentInput = ref(null);

const sortedMessages = computed(() => [...realtimeState.messages].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))));

const conversations = computed(() => state.investors.map((investor, index) => {
  const roomPrefix = investorRoomPrefix(investor.id);
  const roomId = investorRoomId(investor.id);
  const messages = sortedMessages.value.filter((message) => message.roomId === roomId || String(message.roomId || "").startsWith(roomPrefix));
  const lastMessage = messages.at(-1);
  return {
    investor,
    roomId,
    lastMessage,
    messages,
    online: realtimeState.status === "connected" && index === 0,
    unreadCount: selectedInvestorId.value === investor.id ? 0 : unreadMessagesFor({ roomPrefix }),
    preview: lastMessage?.body || "Ready to start",
    timeLabel: lastMessage ? formatRelativeTime(lastMessage.createdAt) : "No history",
  };
}).sort((a, b) => {
  if (!a.lastMessage && !b.lastMessage) return a.investor.name.localeCompare(b.investor.name);
  if (!a.lastMessage) return 1;
  if (!b.lastMessage) return -1;
  return String(b.lastMessage.createdAt).localeCompare(String(a.lastMessage.createdAt));
}));

const filteredConversations = computed(() => {
  const term = searchTerm.value.trim().toLowerCase();
  if (!term) return conversations.value;
  return conversations.value.filter((conversation) => [
    conversation.investor.name,
    conversation.investor.email,
    conversation.preview,
  ].some((value) => String(value || "").toLowerCase().includes(term)));
});

const searchableInvestors = computed(() => {
  const term = searchTerm.value.trim().toLowerCase();
  if (!term) return state.investors;
  return state.investors.filter((investor) => [investor.name, investor.email].some((value) => String(value || "").toLowerCase().includes(term)));
});

const selectedInvestor = computed(() => state.investors.find((investor) => investor.id === selectedInvestorId.value) || null);
const selectedConversation = computed(() => conversations.value.find((conversation) => conversation.investor.id === selectedInvestorId.value) || null);
const currentUser = computed(() => store.currentUser.value);
const selectedRoomPrefix = computed(() => selectedInvestor.value ? investorRoomPrefix(selectedInvestor.value.id) : "");
const roomMessages = computed(() => sortedMessages.value.filter((message) => selectedRoomPrefix.value && String(message.roomId || "").startsWith(selectedRoomPrefix.value)));
const selectedRoomId = computed(() => selectedInvestor.value ? staffInvestorRoomId(selectedInvestor.value.id, currentUser.value?.id || "admin") : "");
const selectedPresence = computed(() => selectedConversation.value?.online ? "Online now" : selectedConversation.value?.lastMessage ? `Last active ${formatRelativeTime(selectedConversation.value.lastMessage.createdAt)}` : "No activity yet");
const unreadTotal = computed(() => conversations.value.reduce((sum, conversation) => sum + conversation.unreadCount, 0));
const canSend = computed(() => Boolean(selectedRoomId.value && (draft.value.trim() || selectedAttachments.value.length)));

const scrollMessagesToBottom = async () => {
  await nextTick();
  if (messagesScroller.value) messagesScroller.value.scrollTop = messagesScroller.value.scrollHeight;
};

watch(() => [selectedInvestorId.value, roomMessages.value.length], () => {
  markCurrentConversationRead();
  scrollMessagesToBottom();
});

const selectConversation = (investorId) => {
  selectedInvestorId.value = investorId;
  markMessagesRead({ roomPrefix: investorRoomPrefix(investorId) });
  scrollMessagesToBottom();
};

onMounted(() => {
  if (!selectedInvestorId.value && state.investors[0]) selectedInvestorId.value = state.investors[0].id;
  markCurrentConversationRead();
  scrollMessagesToBottom();
});

function markCurrentConversationRead() {
  if (selectedRoomPrefix.value) markMessagesRead({ roomPrefix: selectedRoomPrefix.value });
}

const useTemplate = (value) => {
  draft.value = value;
};

const handleAttachmentSelect = (event) => {
  const files = Array.from(event.target.files || []);
  selectedAttachments.value.push(...files.map((file) => ({
    id: `${file.name}_${file.lastModified}_${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
  })));
  event.target.value = "";
};

const removeAttachment = (id) => {
  selectedAttachments.value = selectedAttachments.value.filter((attachment) => attachment.id !== id);
};

const sendMessage = () => {
  if (!canSend.value) return;
  const attachmentText = selectedAttachments.value.length
    ? `\n\nAttachments: ${selectedAttachments.value.map((attachment) => attachment.name).join(", ")}`
    : "";
  const body = `${draft.value.trim() || "Attached files for your review."}${attachmentText}`;
  if (realtimeState.sendMessage?.(body, selectedRoomId.value)) {
    draft.value = "";
    selectedAttachments.value = [];
  }
};

const initials = (name) => String(name || "")
  .split(" ")
  .map((part) => part[0])
  .join("")
  .slice(0, 2)
  .toUpperCase();

const avatarClass = (id) => {
  const classes = ["bg-slate-950", "bg-emerald-700", "bg-blue-700", "bg-zinc-700", "bg-amber-700"];
  const index = Math.abs(String(id || "").split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)) % classes.length;
  return classes[index];
};

const senderFallback = (message) => message.senderRole === "admin" ? "Admin" : selectedInvestor.value?.name || "Investor";

const formatDateTime = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

const formatRelativeTime = (value) => {
  if (!value) return "";
  const timestamp = new Date(value).getTime();
  const diffMinutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
  if (diffMinutes < 1) return "now";
  if (diffMinutes < 60) return `${diffMinutes}m`;
  if (diffMinutes < 1440) return `${Math.round(diffMinutes / 60)}h`;
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};
</script>
