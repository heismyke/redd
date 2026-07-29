<template>
  <main class="flex h-dvh flex-col overflow-hidden bg-stone-50">
    <div class="flex-shrink-0 border-b border-stone-200 bg-white px-6 py-6 lg:px-10">
      <h1 class="font-display text-3xl font-light text-stone-900">Notifications</h1>
    </div>

    <div class="min-h-0 flex-1 p-0 lg:p-4">
      <section class="flex h-full min-h-0 flex-col overflow-hidden bg-white shadow-none lg:rounded-[1.5rem] lg:border lg:border-white/90 lg:shadow-[0_18px_50px_rgb(15_23_42_/_0.06)]">
        <div class="border-b border-stone-100 px-5 pt-5">
          <div class="flex gap-6">
            <button class="border-b-2 pb-3 text-sm font-semibold" :class="activeTab === 'unread' ? 'border-slate-950 text-stone-950' : 'border-transparent text-stone-400'" type="button" @click="activeTab = 'unread'">
              Unread <span class="ml-1 text-xs text-stone-400">{{ unreadCount }}</span>
            </button>
            <button class="border-b-2 pb-3 text-sm font-semibold" :class="activeTab === 'read' ? 'border-slate-950 text-stone-950' : 'border-transparent text-stone-400'" type="button" @click="activeTab = 'read'">
              Read <span class="ml-1 text-xs text-stone-400">{{ readCount }}</span>
            </button>
          </div>
        </div>

        <div class="flex flex-shrink-0 flex-col gap-3 border-b border-stone-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex max-w-sm items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2">
            <Search class="h-4 w-4 flex-shrink-0 text-stone-400" />
            <input v-model="searchTerm" class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400" placeholder="Search notifications" type="search" />
          </div>
          <div class="flex gap-2">
            <button class="btn-outline min-h-10 px-4 text-[10px]" type="button" @click="toggleSort">
              <CalendarDays class="h-4 w-4" />
              {{ sortDirection === "desc" ? "Newest first" : "Oldest first" }}
            </button>
            <button class="btn-outline min-h-10 px-4 text-[10px] disabled:cursor-not-allowed disabled:opacity-45" type="button" :disabled="unreadCount === 0" @click="markAllRead">Mark all as read</button>
          </div>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto">
          <div
            v-for="notification in visibleNotifications"
            :key="notification.id"
            class="grid cursor-pointer gap-4 border-b border-stone-100 px-5 py-4 transition hover:bg-stone-50/70 last:border-0 md:grid-cols-[1fr_220px_160px_32px] md:items-center"
            @click="viewNotification(notification)"
          >
            <div class="flex min-w-0 items-start gap-4">
              <span class="mt-2 h-2 w-2 flex-shrink-0 rounded-full" :class="notification.read ? 'bg-transparent' : 'bg-red-500'"></span>
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-stone-950">{{ notification.title }}</p>
                <p class="mt-1 truncate text-sm text-stone-500">{{ notification.body }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 text-sm text-stone-800">
              <component :is="notification.icon" class="h-4 w-4 text-stone-700" />
              <span>{{ notification.category }}</span>
            </div>
            <p class="text-sm text-stone-600">{{ formatRelative(notification.date) }}</p>
            <div class="relative justify-self-start md:justify-self-end" @click.stop>
              <button class="grid h-8 w-8 place-items-center rounded-full text-stone-400 hover:bg-stone-50 hover:text-stone-700" type="button" title="Notification actions" @click.stop="toggleMenu(notification.id)">
                <MoreHorizontal class="h-4 w-4" />
              </button>
              <div v-if="openMenuId === notification.id" class="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 text-sm shadow-xl shadow-stone-900/10">
                <button class="block w-full px-3 py-2 text-left text-stone-700 hover:bg-stone-50" type="button" @click="viewNotification(notification)">View</button>
                <button class="block w-full px-3 py-2 text-left text-stone-700 hover:bg-stone-50" type="button" @click="toggleRead(notification)">
                  {{ notification.read ? "Mark as unread" : "Mark as read" }}
                </button>
                <button class="block w-full px-3 py-2 text-left text-red-600 hover:bg-red-50" type="button" @click="dismissNotification(notification.id)">Dismiss</button>
              </div>
            </div>
          </div>

          <div v-if="visibleNotifications.length === 0" class="grid h-full min-h-[420px] place-items-center px-5 text-center">
            <div>
              <Bell class="mx-auto mb-4 h-10 w-10 text-stone-300" />
              <p class="text-sm font-semibold text-stone-900">No {{ activeTab }} notifications</p>
              <p class="mt-1 text-sm text-stone-500">App activity, project updates, documents, and account changes will appear here.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { AlertTriangle, Bell, CalendarDays, CheckCircle2, FileText, MoreHorizontal, Search, UserRound } from "@lucide/vue";
import { markNotificationsRead } from "../stores/realtimeStore";
import { state, store } from "../stores/adminStore";

const router = useRouter();
const activeTab = ref("unread");
const searchTerm = ref("");
const openMenuId = ref("");
const sortDirection = ref("desc");
const readIds = ref(readSet("admin_notification_read_ids"));
const dismissedIds = ref(readSet("admin_notification_dismissed_ids"));

onMounted(markNotificationsRead);

const appNotifications = computed(() => [
  ...state.updates.map((update) => ({
    id: `update_${update.id}`,
    title: update.title || "Project update published",
    body: update.body || "A project update was published.",
    category: "Project Update",
    date: update.postedAt,
    icon: AlertTriangle,
    target: propertyTarget(update.propertyId, "updates"),
  })),
  ...state.documents.map((document) => ({
    id: `document_${document.id}`,
    title: document.title || "Document uploaded",
    body: document.propertyId ? "A project document is now available." : "An investor document is now available.",
    category: "Document",
    date: document.uploadedAt,
    icon: FileText,
    target: document.propertyId ? propertyTarget(document.propertyId, "documents") : investorTarget(document.investorId),
  })),
  ...state.milestones.map((milestone) => ({
    id: `milestone_${milestone.id}`,
    title: milestone.title || "Milestone updated",
    body: `Milestone status: ${milestone.status || "pending"}.`,
    category: "Milestone",
    date: milestone.completedDate || milestone.plannedDate,
    icon: CheckCircle2,
    target: propertyTarget(milestone.propertyId, "progress"),
  })),
  ...state.investors.map((investor) => ({
    id: `investor_${investor.id}`,
    title: "Investor account active",
    body: `${investor.name} is listed as ${investor.status || "active"}.`,
    category: "Investor",
    date: investor.memberSince,
    icon: UserRound,
    target: investorTarget(investor.id),
  })),
].filter((item) => !dismissedIds.value.has(item.id)));

const notifications = computed(() => appNotifications.value.map((item) => ({
  ...item,
  read: readIds.value.has(item.id),
})).sort((a, b) => sortDirection.value === "desc" ? dateValue(b.date) - dateValue(a.date) : dateValue(a.date) - dateValue(b.date)));

const visibleNotifications = computed(() => {
  const term = searchTerm.value.trim().toLowerCase();
  return notifications.value
    .filter((item) => activeTab.value === "read" ? item.read : !item.read)
    .filter((item) => !term || [item.title, item.body, item.category].some((value) => String(value || "").toLowerCase().includes(term)));
});

const unreadCount = computed(() => notifications.value.filter((item) => !item.read).length);
const readCount = computed(() => notifications.value.filter((item) => item.read).length);

const markRead = (id) => {
  readIds.value = new Set([...readIds.value, id]);
  writeSet("admin_notification_read_ids", readIds.value);
};

const markAllRead = () => {
  readIds.value = new Set(appNotifications.value.map((item) => item.id));
  writeSet("admin_notification_read_ids", readIds.value);
};

const toggleMenu = (id) => {
  openMenuId.value = openMenuId.value === id ? "" : id;
};

const toggleRead = (notification) => {
  const next = new Set(readIds.value);
  if (notification.read) next.delete(notification.id);
  else next.add(notification.id);
  readIds.value = next;
  writeSet("admin_notification_read_ids", readIds.value);
  openMenuId.value = "";
};

const dismissNotification = (id) => {
  dismissedIds.value = new Set([...dismissedIds.value, id]);
  writeSet("admin_notification_dismissed_ids", dismissedIds.value);
  openMenuId.value = "";
};

const viewNotification = (notification) => {
  markRead(notification.id);
  openMenuId.value = "";
  router.push(notification.target || "/dashboard");
};

const toggleSort = () => {
  sortDirection.value = sortDirection.value === "desc" ? "asc" : "desc";
};

const propertyTarget = (propertyId, focus) => {
  const property = store.propertyById(propertyId);
  return property ? { path: store.propertyPath(property), query: { focus } } : "/dashboard/properties";
};

const investorTarget = (investorId) => investorId ? { path: "/dashboard/investors", query: { investor: investorId } } : "/dashboard/investors";

function readSet(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch {
    return new Set();
  }
}

function writeSet(key, value) {
  localStorage.setItem(key, JSON.stringify([...value]));
};

const dateValue = (value) => {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
};

const formatRelative = (value) => {
  const time = dateValue(value);
  if (!time) return "Scheduled";
  const diffMinutes = Math.max(0, Math.round((Date.now() - time) / 60000));
  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
  if (diffMinutes < 1440) return `${Math.round(diffMinutes / 60)} hours ago`;
  return new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
</script>
