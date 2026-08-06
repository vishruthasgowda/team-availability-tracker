// Team Availability Tracker
// Talks to Supabase's auto-generated REST API for reads/writes,
// and subscribes to Supabase Realtime for live sync across everyone
// looking at the board.

const STATUSES = ["Available", "Busy", "Away"];
const TABLE = "team_members";

const boardEl = document.getElementById("board");
const emptyStateEl = document.getElementById("emptyState");
const errorBannerEl = document.getElementById("errorBanner");
const connStatusEl = document.getElementById("connStatus");
const connLabelEl = document.getElementById("connLabel");
const newNameInput = document.getElementById("newName");
const addBtn = document.getElementById("addBtn");

let supabase;
let members = []; // local cache of rows, keyed for render

function showError(message) {
  errorBannerEl.textContent = message;
  errorBannerEl.hidden = false;
}

function clearError() {
  errorBannerEl.hidden = true;
}

function setConnected(isLive) {
  connStatusEl.classList.toggle("live", isLive);
  connLabelEl.textContent = isLive ? "Live" : "Connecting…";
}

function timeAgo(isoString) {
  if (!isoString) return "";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

function render() {
  boardEl.innerHTML = "";
  emptyStateEl.hidden = members.length !== 0;

  const sorted = [...members].sort((a, b) => a.name.localeCompare(b.name));

  for (const member of sorted) {
    const card = document.createElement("div");
    card.className = "nameplate";

    const top = document.createElement("div");
    top.className = "nameplate-top";

    const name = document.createElement("span");
    name.className = "nameplate-name";
    name.textContent = member.name;

    const meta = document.createElement("div");
    meta.className = "nameplate-meta";

    const updated = document.createElement("span");
    updated.className = "updated-at";
    updated.textContent = timeAgo(member.updated_at);

    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "✕";
    removeBtn.title = `Remove ${member.name}`;
    removeBtn.addEventListener("click", () => removeMember(member.id));

    meta.append(updated, removeBtn);
    top.append(name, meta);

    const slider = document.createElement("div");
    slider.className = "slider";

    for (const status of STATUSES) {
      const btn = document.createElement("button");
      btn.dataset.status = status;
      btn.className = status === member.status ? "active" : "";

      const dot = document.createElement("span");
      dot.className = "dot";

      const label = document.createElement("span");
      label.textContent = status;

      btn.append(dot, label);
      btn.addEventListener("click", () => updateStatus(member.id, status));
      slider.appendChild(btn);
    }

    card.append(top, slider);
    boardEl.appendChild(card);
  }
}

async function loadMembers() {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    showError(`Couldn't load the board: ${error.message}`);
    return;
  }
  clearError();
  members = data;
  render();
}

async function addMember() {
  const name = newNameInput.value.trim();
  if (!name) return;

  addBtn.disabled = true;
  const { error } = await supabase
    .from(TABLE)
    .insert({ name, status: "Available", updated_at: new Date().toISOString() });
  addBtn.disabled = false;

  if (error) {
    showError(`Couldn't add ${name}: ${error.message}`);
    return;
  }
  clearError();
  newNameInput.value = "";
  // Realtime subscription will pick up the insert and re-render.
}

async function updateStatus(id, status) {
  // Optimistic update so the UI feels instant even before the
  // realtime event round-trips back.
  const member = members.find((m) => m.id === id);
  if (member) {
    member.status = status;
    member.updated_at = new Date().toISOString();
    render();
  }

  const { error } = await supabase
    .from(TABLE)
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    showError(`Couldn't update status: ${error.message}`);
    loadMembers(); // resync with server truth
  }
}

async function removeMember(id) {
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) {
    showError(`Couldn't remove teammate: ${error.message}`);
  }
}

function subscribeToChanges() {
  supabase
    .channel("team_members_changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: TABLE },
      (payload) => {
        if (payload.eventType === "INSERT") {
          members.push(payload.new);
        } else if (payload.eventType === "UPDATE") {
          const idx = members.findIndex((m) => m.id === payload.new.id);
          if (idx !== -1) members[idx] = payload.new;
        } else if (payload.eventType === "DELETE") {
          members = members.filter((m) => m.id !== payload.old.id);
        }
        render();
      }
    )
    .subscribe((status) => {
      setConnected(status === "SUBSCRIBED");
    });
}

function init() {
  if (
    !window.supabase ||
    SUPABASE_URL.includes("YOUR-PROJECT-REF") ||
    SUPABASE_ANON_KEY.includes("YOUR-ANON-PUBLIC-KEY")
  ) {
    showError(
      "Supabase isn't configured yet. Open config.js and paste in your project URL and anon key (see README.md)."
    );
    return;
  }

  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  loadMembers();
  subscribeToChanges();

  addBtn.addEventListener("click", addMember);
  newNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addMember();
  });

  // Refresh "x minutes ago" labels periodically without refetching.
  setInterval(render, 30000);
}

window.addEventListener("DOMContentLoaded", init);
