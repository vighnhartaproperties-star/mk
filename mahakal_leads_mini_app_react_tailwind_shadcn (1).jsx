import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, Users, Settings as SettingsIcon, Bell, Plus, Search, CheckCircle2, XCircle, CalendarDays, MapPin, Phone, Mail, NotebookPen, ChevronRight, LogOut
} from "lucide-react";

// shadcn/ui imports
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/**
 * MAHAKAL LEADS – SINGLE‑FILE MINI APP
 * --------------------------------------------------
 * What you get:
 * - Login (email / mobile / password) – simple local validation
 * - Dashboard cards: Today Follow-ups, Pending Site Visits, Won/Lost
 * - Lead List + Search/Filter + Add Lead
 * - Lead Detail page: update fields, notes, stage changes
 * - Follow-up creator (date + note)
 * - Notifications panel (simulated push)
 * - Settings/Admin: executives, sources, stages, theme accents
 * - LocalStorage persistence (no backend required)
 *
 * How to use outside this preview:
 * 1) Create a Vite/Next app with Tailwind + shadcn.
 * 2) Drop this file in your app and render <MahakalApp />.
 */

// ---------- Utilities ----------
const LS_KEYS = {
  leads: "mahakal_leads_v1",
  settings: "mahakal_settings_v1",
  auth: "mahakal_auth_v1",
  notifications: "mahakal_notifications_v1",
};

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36).slice(4);
}

function saveLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function loadLS(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || ""); } catch { return fallback; }
}

const DEFAULT_SETTINGS = {
  executives: ["Anuja", "Rahul", "Sneha"],
  sources: ["Walk-in", "Portal", "Referral", "Facebook", "Instagram"],
  stages: ["New", "Contacted", "Site Visit", "Negotiation", "Won", "Lost"],
  accent: "indigo",
  pushEnabled: true,
};

function useSettings() {
  const [settings, setSettings] = useState(() => loadLS(LS_KEYS.settings, DEFAULT_SETTINGS) || DEFAULT_SETTINGS);
  useEffect(() => saveLS(LS_KEYS.settings, settings), [settings]);
  return [settings, setSettings];
}

// ---------- Data Types ----------
/** @typedef {{id:string, name:string, contact:string, email?:string, budget?:string, location?:string, source?:string, executive?:string, stage:string, notes:string[], followups:{id:string, date:string, note:string, done?:boolean}[], siteVisit?:string, createdAt:string, updatedAt:string}} Lead */

// Seed sample data if empty
function seedLeadsIfEmpty() {
  const current = loadLS(LS_KEYS.leads);
  if (current && Array.isArray(current) && current.length) return current;
  const now = new Date();
  const seed = [
    { id: uid(), name: "Rohan Patel", contact: "98200 11111", email: "rohan@example.com", budget: "80L", location: "Panvel", source: "Portal", executive: "Anuja", stage: "Contacted", notes: ["Asked for 2BHK near NMIA"], followups: [ { id: uid(), date: new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString(), note: "Call back 4 pm" } ], createdAt: now.toISOString(), updatedAt: now.toISOString() },
    { id: uid(), name: "Priya Deshmukh", contact: "98920 22222", email: "priya@example.com", budget: "1.1Cr", location: "Kharghar", source: "Referral", executive: "Rahul", stage: "Site Visit", notes: ["Prefers high floor"], followups: [], siteVisit: new Date(now.getFullYear(), now.getMonth(), now.getDate()+1).toISOString(), createdAt: now.toISOString(), updatedAt: now.toISOString() },
    { id: uid(), name: "Imran Shaikh", contact: "99304 33333", email: "imran@example.com", budget: "65L", location: "Taloja", source: "Facebook", executive: "Sneha", stage: "Won", notes: ["Booked 1BHK"], followups: [], createdAt: now.toISOString(), updatedAt: now.toISOString() },
  ];
  saveLS(LS_KEYS.leads, seed);
  return seed;
}

// ---------- Auth ----------
function useAuth() {
  const [auth, setAuth] = useState(() => loadLS(LS_KEYS.auth, null));
  useEffect(() => saveLS(LS_KEYS.auth, auth), [auth]);
  return [auth, setAuth];
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const submit = (e) => {
    e.preventDefault();
    onLogin({ email, mobile, name: email?.split("@")[0] || "Admin" });
  };
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-b from-gray-50 to-white">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2"><Users className="h-5 w-5"/> Mahakal CRM</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4"/>
                <Input type="email" placeholder="you@company.com" value={email} onChange={(e)=>setEmail(e.target.value)} required/>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Mobile</Label>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4"/>
                <Input type="tel" placeholder="98xxxxxxx" value={mobile} onChange={(e)=>setMobile(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" value={password} onChange={(e)=>setPassword(e.target.value)} required/>
            </div>
            <Button type="submit" className="w-full">Login</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------- Core App ----------
function StatCard({ title, value, icon:Icon, tone="" }){
  return (
    <Card className={`hover:shadow-lg transition-shadow`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Icon className="h-4 w-4"/>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-3xl font-semibold`}>{value}</div>
      </CardContent>
    </Card>
  )
}

function Toolbar({ onAdd, onSearch, search, children }){
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
      <div className="flex items-center gap-2 w-full md:w-auto">
        <Search className="h-4 w-4"/>
        <Input placeholder="Search leads by name, phone, location..." value={search} onChange={(e)=>onSearch(e.target.value)} className="w-full md:w-[380px]"/>
      </div>
      <div className="flex items-center gap-2">
        {children}
        <Button onClick={onAdd}><Plus className="h-4 w-4 mr-1"/> Add Lead</Button>
      </div>
    </div>
  )
}

function Pill({ children }){
  return <span className="px-2 py-0.5 rounded-full text-xs bg-muted mr-1">{children}</span>
}

function stageTone(stage){
  switch(stage){
    case "New": return "";
    case "Contacted": return "";
    case "Site Visit": return "";
    case "Negotiation": return "";
    case "Won": return "text-green-600";
    case "Lost": return "text-red-600";
    default: return "";
  }
}

function LeadsList({ leads, settings, onOpen, filters, setFilters }){
  const filtered = useMemo(()=>{
    let arr = leads;
    if(filters.q){
      const q = filters.q.toLowerCase();
      arr = arr.filter(l => [l.name,l.contact,l.location,l.source,l.executive].some(v=>String(v||"").toLowerCase().includes(q)));
    }
    if(filters.stage && filters.stage!=="All") arr = arr.filter(l=>l.stage===filters.stage);
    if(filters.exec && filters.exec!=="All") arr = arr.filter(l=>l.executive===filters.exec);
    return arr;
  },[leads, filters]);

  return (
    <div className="space-y-4">
      <Toolbar onAdd={()=>onOpen("add")} onSearch={(v)=>setFilters({...filters, q:v})} search={filters.q}>
        <Select value={filters.stage} onValueChange={(v)=>setFilters({...filters, stage:v})}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Stage"/></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Stages</SelectItem>
            {settings.stages.map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filters.exec} onValueChange={(v)=>setFilters({...filters, exec:v})}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Executive"/></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Execs</SelectItem>
            {settings.executives.map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </Toolbar>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(l => (
          <Card key={l.id} className="group cursor-pointer hover:shadow-lg" onClick={()=>onOpen("detail", l)}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span>{l.name}</span>
                <Badge variant="outline" className={stageTone(l.stage)}>{l.stage}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <div className="flex items-center gap-2"><Phone className="h-4 w-4"/>{l.contact}</div>
              <div className="flex items-center gap-2"><Mail className="h-4 w-4"/>{l.email||"—"}</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4"/>{l.location||"—"}</div>
              <div className="flex items-center gap-2"><NotebookPen className="h-4 w-4"/>Notes: {l.notes?.length||0}</div>
              <div className="text-xs text-muted-foreground">Exec: {l.executive||"—"} • Source: {l.source||"—"}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LeadForm({ initial, onSave, settings }){
  const [form, setForm] = useState(initial || { name:"", contact:"", email:"", budget:"", location:"", source: settings.sources[0], executive: settings.executives[0], stage: settings.stages[0], notes:[], followups:[] });
  const set = (k,v)=> setForm(prev=>({...prev,[k]:v}));
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e=>set("name", e.target.value)} placeholder="Lead name"/></div>
      <div className="space-y-2"><Label>Contact</Label><Input value={form.contact} onChange={e=>set("contact", e.target.value)} placeholder="Phone number"/></div>
      <div className="space-y-2"><Label>Email</Label><Input value={form.email} onChange={e=>set("email", e.target.value)} placeholder="Email"/></div>
      <div className="space-y-2"><Label>Budget</Label><Input value={form.budget} onChange={e=>set("budget", e.target.value)} placeholder="e.g., 85L"/></div>
      <div className="space-y-2"><Label>Location</Label><Input value={form.location} onChange={e=>set("location", e.target.value)} placeholder="Panvel / Kharghar..."/></div>
      <div className="space-y-2">
        <Label>Source</Label>
        <Select value={form.source} onValueChange={(v)=>set("source", v)}>
          <SelectTrigger><SelectValue/></SelectTrigger>
          <SelectContent>{settings.sources.map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Assigned Executive</Label>
        <Select value={form.executive} onValueChange={(v)=>set("executive", v)}>
          <SelectTrigger><SelectValue/></SelectTrigger>
          <SelectContent>{settings.executives.map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Lead Stage</Label>
        <Select value={form.stage} onValueChange={(v)=>set("stage", v)}>
          <SelectTrigger><SelectValue/></SelectTrigger>
          <SelectContent>{settings.stages.map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="md:col-span-2 space-y-2">
        <Label>Notes</Label>
        <Textarea value={form.__note||""} onChange={e=>set("__note", e.target.value)} placeholder="Initial note (optional)"/>
      </div>
      <div className="md:col-span-2 flex justify-end gap-2">
        <Button variant="outline" onClick={()=>onSave(null)}>Cancel</Button>
        <Button onClick={()=>{
          const now = new Date().toISOString();
          const payload = { id: initial?.id || uid(), ...form, notes: form.__note ? [...(initial?.notes||[]), form.__note] : (initial?.notes||[]), createdAt: initial?.createdAt || now, updatedAt: now };
          delete payload.__note;
          onSave(payload);
        }}>{initial?"Update Lead":"Create Lead"}</Button>
      </div>
    </div>
  );
}

function LeadDetail({ lead, onBack, onSave, settings, onAddFollowup }){
  const [edit, setEdit] = useState(false);
  const [stage, setStage] = useState(lead.stage);
  useEffect(()=>setStage(lead.stage),[lead.stage]);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground cursor-pointer" onClick={onBack}>
          <ChevronRight className="rotate-180 h-4 w-4"/> Back to list
        </div>
        <div className="flex items-center gap-2">
          <Select value={stage} onValueChange={(v)=>setStage(v)}>
            <SelectTrigger className="w-[160px]"><SelectValue/></SelectTrigger>
            <SelectContent>{settings.stages.map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Button onClick={()=>onSave({ ...lead, stage })}>Change Stage</Button>
        </div>
      </div>

      {!edit ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">{lead.name} <Badge variant="outline" className={stageTone(lead.stage)}>{lead.stage}</Badge></CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div><span className="font-medium">Contact:</span> {lead.contact}</div>
              <div><span className="font-medium">Email:</span> {lead.email || "—"}</div>
              <div><span className="font-medium">Budget:</span> {lead.budget || "—"}</div>
              <div><span className="font-medium">Location:</span> {lead.location || "—"}</div>
              <div><span className="font-medium">Source:</span> {lead.source || "—"}</div>
              <div><span className="font-medium">Executive:</span> {lead.executive || "—"}</div>
            </div>
            <Separator className="my-3"/>
            <div>
              <div className="font-medium mb-2">Notes</div>
              <ul className="list-disc pl-5 space-y-1">
                {(lead.notes||[]).length? lead.notes.map((n,i)=> <li key={i}>{n}</li>) : <li className="text-muted-foreground">No notes yet.</li>}
              </ul>
            </div>
            <div className="flex gap-2 pt-3">
              <Button variant="outline" onClick={()=>setEdit(true)}>Edit Details</Button>
              <Button onClick={()=>onAddFollowup(lead)}>Add Follow-up</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader><CardTitle>Edit Lead</CardTitle></CardHeader>
          <CardContent>
            <LeadForm initial={lead} onSave={(payload)=>{ if(payload) onSave(payload); setEdit(false); }} settings={settings}/>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5"/> Follow-ups</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {(lead.followups||[]).length? lead.followups.map(f => (
            <div key={f.id} className="p-3 rounded-lg border flex items-center justify-between">
              <div>
                <div className="font-medium">{new Date(f.date).toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">{f.note}</div>
              </div>
              {f.done ? <CheckCircle2 className="text-green-600"/> : <Badge variant="outline">Pending</Badge>}
            </div>
          )) : <div className="text-muted-foreground">No follow-ups yet.</div>}
        </CardContent>
      </Card>
    </div>
  );
}

function FollowupForm({ lead, onSave }){
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  return (
    <Card>
      <CardHeader><CardTitle>Add Follow-up for {lead.name}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2"><Label>Date & Time</Label><Input type="datetime-local" value={date} onChange={e=>setDate(e.target.value)} /></div>
        <div className="space-y-2"><Label>Note</Label><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Call at 5pm, send brochure, schedule site visit..."/></div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={()=>onSave(null)}>Cancel</Button><Button onClick={()=> onSave({ id: uid(), date: date ? new Date(date).toISOString() : new Date().toISOString(), note })}>Save Follow-up</Button></div>
      </CardContent>
    </Card>
  );
}

function Notifications({ notifications, setNotifications }){
  const pendingToday = notifications.filter(n => !n.read);
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5"/> Notifications</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {notifications.length ? notifications.map(n => (
          <div key={n.id} className="p-3 border rounded-lg flex items-center justify-between">
            <div>
              <div className="font-medium">{n.title}</div>
              <div className="text-sm text-muted-foreground">{n.body}</div>
            </div>
            {!n.read ? <Button size="sm" onClick={()=> setNotifications(prev => prev.map(x => x.id===n.id?{...x, read:true}:x))}>Mark Read</Button> : <Badge variant="outline">Read</Badge>}
          </div>
        )) : <div className="text-muted-foreground">All clear! No notifications.</div>}
      </CardContent>
    </Card>
  );
}

function Settings({ settings, setSettings }){
  const [exec, setExec] = useState("");
  const [source, setSource] = useState("");
  const [stage, setStage] = useState("");
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><SettingsIcon className="h-5 w-5"/> Settings / Admin Controls</CardTitle></CardHeader>
      <CardContent className="grid md:grid-cols-3 gap-5">
        <div className="space-y-3">
          <div className="font-medium">Add / Remove Executives</div>
          <div className="flex gap-2"><Input value={exec} onChange={e=>setExec(e.target.value)} placeholder="New executive name"/><Button onClick={()=>{ if(exec) setSettings(s=>({...s, executives: [...s.executives, exec]})); setExec("")}}>Add</Button></div>
          <div className="flex flex-wrap gap-2">{settings.executives.map((e,i)=> <Badge key={i} onClick={()=> setSettings(s=>({...s, executives: s.executives.filter(x=>x!==e)}))} className="cursor-pointer" variant="secondary">{e} ✕</Badge>)}</div>
        </div>
        <div className="space-y-3">
          <div className="font-medium">Manage Sources</div>
          <div className="flex gap-2"><Input value={source} onChange={e=>setSource(e.target.value)} placeholder="e.g., Instagram"/><Button onClick={()=>{ if(source) setSettings(s=>({...s, sources: [...s.sources, source]})); setSource("")}}>Add</Button></div>
          <div className="flex flex-wrap gap-2">{settings.sources.map((e,i)=> <Badge key={i} onClick={()=> setSettings(s=>({...s, sources: s.sources.filter(x=>x!==e)}))} className="cursor-pointer" variant="secondary">{e} ✕</Badge>)}</div>
        </div>
        <div className="space-y-3">
          <div className="font-medium">Customize Stages</div>
          <div className="flex gap-2"><Input value={stage} onChange={e=>setStage(e.target.value)} placeholder="e.g., Document Pending"/><Button onClick={()=>{ if(stage) setSettings(s=>({...s, stages: [...s.stages, stage]})); setStage("")}}>Add</Button></div>
          <div className="flex flex-wrap gap-2">{settings.stages.map((e,i)=> <Badge key={i} onClick={()=> setSettings(s=>({...s, stages: s.stages.filter(x=>x!==e)}))} className="cursor-pointer" variant="secondary">{e} ✕</Badge>)}</div>
        </div>
        <Separator className="md:col-span-3"/>
        <div className="space-y-2">
          <div className="font-medium">Push Notifications</div>
          <div className="flex items-center gap-2"><Switch checked={settings.pushEnabled} onCheckedChange={(v)=> setSettings(s=>({...s, pushEnabled: v}))}/> Enable reminders for today’s follow-ups</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MahakalApp(){
  const [auth, setAuth] = useAuth();
  const [settings, setSettings] = useSettings();
  const [leads, setLeads] = useState(() => seedLeadsIfEmpty());
  const [view, setView] = useState("dashboard"); // dashboard | list | detail | add | followup | settings | notifications
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ q:"", stage:"All", exec:"All" });
  const [notifications, setNotifications] = useState(()=> loadLS(LS_KEYS.notifications, []));

  // persist
  useEffect(()=> saveLS(LS_KEYS.leads, leads), [leads]);
  useEffect(()=> saveLS(LS_KEYS.notifications, notifications), [notifications]);

  // derive stats
  const todayISO = new Date().toISOString().slice(0,10);
  const todaysFollowups = leads.flatMap(l => (l.followups||[]).map(f=>({lead:l, f}))).filter(x=> (x.f.date||"").slice(0,10)===todayISO && !x.f.done);
  const pendingSiteVisits = leads.filter(l=> l.stage==="Site Visit" && l.siteVisit && l.siteVisit.slice(0,10)>=todayISO);
  const won = leads.filter(l=> l.stage==="Won").length;
  const lost = leads.filter(l=> l.stage==="Lost").length;

  // push notifications (simulated)
  useEffect(()=>{
    if(!settings.pushEnabled) return;
    const already = new Set(notifications.map(n=>n.key));
    const newOnes = todaysFollowups
      .filter(x=> !already.has("fu_"+x.f.id))
      .map(x=> ({ id: uid(), key: "fu_"+x.f.id, title: `Follow-up: ${x.lead.name}`, body: new Date(x.f.date).toLocaleString(), read:false }));
    if(newOnes.length) setNotifications(prev=> [...newOnes, ...prev]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todaysFollowups.length, settings.pushEnabled]);

  if(!auth){
    return <Login onLogin={(user)=> setAuth(user)} />
  }

  function Header(){
    return (
      <div className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl grid place-items-center bg-primary/10"><Users className="h-4 w-4"/></div>
            <div className="font-semibold">Mahakal Leads</div>
            <Badge variant="secondary" className="ml-2">Admin</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant={view==="dashboard"?"default":"ghost"} onClick={()=>setView("dashboard")}><LayoutDashboard className="h-4 w-4 mr-2"/>Dashboard</Button>
            <Button variant={view==="list"?"default":"ghost"} onClick={()=>setView("list")}><Users className="h-4 w-4 mr-2"/>Leads</Button>
            <Button variant={view==="notifications"?"default":"ghost"} onClick={()=>setView("notifications")}><Bell className="h-4 w-4 mr-2"/>Alerts {notifications.some(n=>!n.read)? <span className="ml-1 text-xs">•</span> : null}</Button>
            <Button variant={view==="settings"?"default":"ghost"} onClick={()=>setView("settings")}><SettingsIcon className="h-4 w-4 mr-2"/>Settings</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline"><Users className="h-4 w-4 mr-2"/>{auth.name || "Admin"}</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{auth.email}</DropdownMenuLabel>
                <DropdownMenuSeparator/>
                <DropdownMenuItem onClick={()=>{ saveLS(LS_KEYS.auth, null); setAuth(null); }}><LogOut className="h-4 w-4 mr-2"/> Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  }

  function Dashboard(){
    return (
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <div className="grid md:grid-cols-3 gap-4">
          <StatCard title="Today's Follow-ups" value={todaysFollowups.length} icon={CalendarDays} />
          <StatCard title="Pending Site Visits" value={pendingSiteVisits.length} icon={MapPin} />
          <StatCard title="Leads Won / Lost" value={`${won} / ${lost}`} icon={CheckCircle2} />
        </div>

        <Tabs defaultValue="quick">
          <TabsList>
            <TabsTrigger value="quick">Quick Actions</TabsTrigger>
            <TabsTrigger value="today">Today's Follow-ups</TabsTrigger>
          </TabsList>
          <TabsContent value="quick" className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button onClick={()=> setView("add")}><Plus className="h-4 w-4 mr-1"/> Add New Lead</Button>
              <Button variant="outline" onClick={()=> setView("list")}>View All Leads</Button>
              <Button variant="outline" onClick={()=> setView("settings")}>Customize Stages</Button>
            </div>
          </TabsContent>
          <TabsContent value="today" className="space-y-3">
            {todaysFollowups.length? todaysFollowups.map(({lead,f})=> (
              <div key={f.id} className="p-3 border rounded-lg flex items-center justify-between">
                <div>
                  <div className="font-medium">{lead.name} • {new Date(f.date).toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">{f.note}</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={()=>{ setSelected(lead); setView("detail"); }}>Open</Button>
                  <Button onClick={()=>{
                    setLeads(ls=> ls.map(l=> l.id===lead.id ? { ...l, followups: l.followups.map(x=> x.id===f.id ? {...x, done:true}: x) } : l));
                  }}>Mark Done</Button>
                </div>
              </div>
            )) : <div className="text-muted-foreground">No follow-ups due today. ✨</div>}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  function ListView(){
    return (
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <LeadsList leads={leads} settings={settings} onOpen={(next, lead)=>{ if(next==="add") setView("add"); else { setSelected(lead); setView("detail"); } }} filters={filters} setFilters={setFilters} />
      </div>
    );
  }

  function AddView(){
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <Card>
          <CardHeader><CardTitle>Add New Lead</CardTitle></CardHeader>
          <CardContent>
            <LeadForm settings={settings} onSave={(payload)=>{
              if(payload){ setLeads(prev=> [payload, ...prev]); setSelected(payload); setView("detail"); }
              else setView("list");
            }}/>
          </CardContent>
        </Card>
      </div>
    );
  }

  function DetailView(){
    if(!selected) return null;
    const lead = leads.find(l=> l.id===selected.id) || selected;
    return (
      <div className="max-w-5xl mx-auto p-4 space-y-6">
        <LeadDetail lead={lead} onBack={()=> setView("list")} onSave={(payload)=>{
          setLeads(prev=> prev.map(l=> l.id===payload.id? payload: l));
          setSelected(payload);
        }} settings={settings} onAddFollowup={(lead)=>{ setSelected(lead); setView("followup"); }} />
      </div>
    );
  }

  function FollowupView(){
    const lead = leads.find(l=> l.id===selected?.id);
    if(!lead) return null;
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-6">
        <FollowupForm lead={lead} onSave={(payload)=>{
          if(payload){
            setLeads(prev=> prev.map(l=> l.id===lead.id? { ...l, followups: [payload, ...(l.followups||[])] }: l));
          }
          setView("detail");
        }}/>
      </div>
    );
  }

  function SettingsView(){
    return (
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        <Settings settings={settings} setSettings={(s)=>{ setSettings(s); }} />
      </div>
    );
  }

  function NotificationsView(){
    return (
      <div className="max-w-5xl mx-auto p-4 space-y-6">
        <Notifications notifications={notifications} setNotifications={setNotifications} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header/>
      {view==="dashboard" && <Dashboard/>}
      {view==="list" && <ListView/>}
      {view==="add" && <AddView/>}
      {view==="detail" && <DetailView/>}
      {view==="followup" && <FollowupView/>}
      {view==="settings" && <SettingsView/>}
      {view==="notifications" && <NotificationsView/>}
    </div>
  );
}
