
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type EventItem = {
  id: string;
  title: string;
  ends_at: string | null;
  status: string;
};

type UserItem = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
};

export default function AdminAutorisationsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventId, setEventId] = useState("");
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<UserItem | null>(null);
  const [canSell, setCanSell] = useState(true);
  const [canScan, setCanScan] = useState(true);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPage() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/connexion");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (profileError || profile?.role !== "owner") {
        router.replace("/");
        return;
      }

      const { data, error: eventsError } = await supabase
        .from("events")
        .select("id, title, ends_at, status")
        .order("created_at", { ascending: false });

      if (eventsError) {
        setError("Impossible de charger les événements.");
      } else {
        const activeEvents = (data || []).filter(
          (event: EventItem) =>
            event.ends_at && new Date(event.ends_at) > new Date()
        );

        setEvents(activeEvents);
      }

      setLoading(false);
    }

    loadPage();
  }, [router]);

  async function searchUser() {
    setError("");
    setMessage("");
    setUser(null);

    if (!eventId) {
      setError("Sélectionne d'abord un événement.");
      return;
    }

    if (!email.trim()) {
      setError("Entre l'adresse e-mail de la personne.");
      return;
    }

    setSearching(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("Ta session a expiré. Reconnecte-toi.");
        return;
      }

      const params = new URLSearchParams({
        email: email.trim(),
        event_id: eventId,
      });

      const response = await fetch(
        `/api/organisateur/autorisation/recherche?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Personne introuvable.");
        return;
      }

      setUser(result.user);
      setCanSell(true);
      setCanScan(true);
    } catch {
      setError("Une erreur est survenue pendant la recherche.");
    } finally {
      setSearching(false);
    }
  }

  async function assignAccess() {
    setError("");
    setMessage("");

    if (!eventId || !user) {
      setError("Sélectionne un événement et recherche une personne.");
      return;
    }

    if (!canSell && !canScan) {
      setError("Choisis au moins une autorisation.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("Ta session a expiré. Reconnecte-toi.");
        return;
      }

      const response = await fetch("/api/organisateur/autorisation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          event_id: eventId,
          user_id: user.id,
          can_sell: canSell,
          can_scan: canScan,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Impossible d'attribuer les droits.");
        return;
      }

      setMessage(
        `Les autorisations ont été attribuées à ${user.full_name || user.email}.`
      );

      setUser(null);
      setEmail("");
    } catch {
      setError("Une erreur est survenue pendant l'attribution.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101B35] text-white flex items-center justify-center">
        Chargement...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101B35] text-white px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => router.push("/admin")}
          className="mb-6 text-[#D6B36A] hover:underline"
        >
          ← Retour à l'administration
        </button>

        <div className="mb-8">
          <p className="text-[#D6B36A] font-semibold tracking-widest text-sm">
            S2KPASS
          </p>
          <h1 className="text-3xl font-bold mt-2">
            Gestion des autorisations
          </h1>
          <p className="text-gray-300 mt-2">
            Affecte des agents ou des clients aux événements.
          </p>
        </div>

        <section className="bg-[#101F39] border border-[#34415D] rounded-2xl p-5 sm:p-7">
          <h2 className="text-xl font-semibold mb-5">
            Attribuer des droits
          </h2>

          <label className="block text-sm mb-2">
            Choisir un événement
          </label>

          <select
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              setUser(null);
              setError("");
              setMessage("");
            }}
            className="w-full bg-[#101B35] border border-gray-600 rounded-lg p-3 mb-5 text-white"
          >
            <option value="">Sélectionner un événement</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>

          {events.length === 0 && (
            <p className="text-sm text-yellow-300 mb-5">
              Aucun événement avec une date de fin future n'est disponible.
            </p>
          )}

          <label className="block text-sm mb-2">
            Adresse e-mail de l'agent ou du client
          </label>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              className="flex-1 min-w-0 bg-[#101B35] border border-gray-600 rounded-lg p-3 text-white"
            />

            <button
              onClick={searchUser}
              disabled={searching || !eventId}
              className="bg-[#D6B36A] text-[#101B35] font-bold px-6 py-3 rounded-lg disabled:opacity-50"
            >
              {searching ? "Recherche..." : "Rechercher"}
            </button>
          </div>

          {user && (
            <div className="mt-6 border border-[#D6B36A] rounded-xl p-5">
              <h3 className="font-semibold text-lg mb-2">
                Personne trouvée
              </h3>

              <p className="text-gray-200">
                Nom : {user.full_name || "Non renseigné"}
              </p>
              <p className="text-gray-200">
                E-mail : {user.email || "Non renseigné"}
              </p>
              <p className="text-gray-200">
                Rôle : {user.role === "agent" ? "Agent" : "Client"}
              </p>

              <div className="mt-5 space-y-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={canSell}
                    onChange={(e) => setCanSell(e.target.checked)}
                    className="w-5 h-5 accent-[#D6B36A]"
                  />
                  <span>Autoriser la vente de billets</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={canScan}
                    onChange={(e) => setCanScan(e.target.checked)}
                    className="w-5 h-5 accent-[#D6B36A]"
                  />
                  <span>Autoriser le scan des billets</span>
                </label>
              </div>

              <button
                onClick={assignAccess}
                disabled={saving}
                className="w-full mt-6 bg-[#D6B36A] text-[#101B35] font-bold py-3 rounded-lg disabled:opacity-50"
              >
                {saving ? "Attribution..." : "Confirmer l'autorisation"}
              </button>
            </div>
          )}

          {error && (
            <p className="mt-5 text-red-400 text-sm">{error}</p>
          )}

          {message && (
            <p className="mt-5 text-green-400 text-sm">{message}</p>
          )}
        </section>

        <p className="text-gray-400 text-sm mt-5">
          Les autorisations expirent automatiquement à la date de fin de
          l'événement.
        </p>
      </div>
    </main>
  );
}
