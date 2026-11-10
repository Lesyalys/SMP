// src/screens/MkbEditorScreen.tsx
import { useEffect, useRef, useState } from "react";
import {
  fetchIcd10Children,
  searchIcd10Direct,
  fetchParentIdsWithChildren,
  createIcd10Node,
  updateIcd10Node,
  deleteIcd10Subtree,
  hideIcd10Node,
  showIcd10Node,
  isIcd10UsedInSmp,
} from "../DB/queries.ts";
import { useToast } from "../components/toast.ts";
import type { Icd10Item } from "./call-card/types.ts";

type Props = {
  onBack: () => void;
  onOpenCallCard: (item: Icd10Item) => void;
};

export default function MkbEditorScreen({ onBack, onOpenCallCard }: Props) {
  const { notify } = useToast();
  const [query, setQuery] = useState("");
  const [nodes, setNodes] = useState<Record<string, Icd10Item[]>>({});
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [loadingNodes, setLoadingNodes] = useState<Set<number | "root">>(
    new Set(),
  );
  const [parentIds, setParentIds] = useState<Set<number>>(new Set());
  const [parentIdsLoaded, setParentIdsLoaded] = useState(false);
  const [searchResults, setSearchResults] = useState<Icd10Item[]>([]);
  const [searching, setSearching] = useState(false);
  const reqIdRef = useRef(0);
  const searchMode = query.trim().length >= 2;

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Icd10Item | null>(null);
  const [parentForNew, setParentForNew] = useState<Icd10Item | null>(null);
  const [form, setForm] = useState({
    MKB_CODE: "",
    MKB_NAME: "",
    REC_CODE: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingNodes((s) => new Set(s).add("root"));
      const [roots, parents] = await Promise.all([
        fetchIcd10Children(null),
        fetchParentIdsWithChildren(),
      ]);
      if (!alive) return;
      setNodes((n) => ({ ...n, root: roots }));
      setParentIds(parents);
      setParentIdsLoaded(true);
      setLoadingNodes((s) => {
        const next = new Set(s);
        next.delete("root");
        return next;
      });
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    const myId = ++reqIdRef.current;
    const t = setTimeout(async () => {
      setSearching(true);
      const data = await searchIcd10Direct(q);
      if (myId !== reqIdRef.current) return;
      setSearchResults(data as Icd10Item[]);
      setSearching(false);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  async function toggleNode(item: Icd10Item) {
    const id = item.ID;
    if (parentIdsLoaded && !parentIds.has(id)) return;
    if (expanded.has(id)) {
      setExpanded((prev) => {
        const n = new Set(prev);
        n.delete(id);
        return n;
      });
      return;
    }
    if (!nodes[id]) {
      setLoadingNodes((s) => new Set(s).add(id));
      const children = await fetchIcd10Children(id);
      setLoadingNodes((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
      setNodes((n) => ({ ...n, [id]: children }));
    }
    setExpanded((prev) => new Set(prev).add(id));
  }

  function openCreate(parent: Icd10Item | null) {
    setEditing(null);
    setParentForNew(parent);
    setForm({ MKB_CODE: "", MKB_NAME: "", REC_CODE: "" });
    setEditOpen(true);
  }

  function openEdit(item: Icd10Item) {
    setEditing(item);
    setParentForNew(null);
    setForm({
      MKB_CODE: item.MKB_CODE,
      MKB_NAME: item.MKB_NAME,
      REC_CODE: item.REC_CODE ?? "",
    });
    setEditOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editing) {
        const ok = await updateIcd10Node(editing.ID, {
          MKB_CODE: form.MKB_CODE,
          MKB_NAME: form.MKB_NAME,
          REC_CODE: form.REC_CODE,
        });
        if (!ok) throw new Error("Не удалось обновить узел");
        notify("Узел обновлён", "success");
      } else {
        if (!form.MKB_CODE.trim() || !form.MKB_NAME.trim()) {
          throw new Error("Код и название обязательны");
        }
        const res = await createIcd10Node({
          parentId: parentForNew?.ID ?? null,
          MKB_CODE: form.MKB_CODE,
          MKB_NAME: form.MKB_NAME,
          REC_CODE: form.REC_CODE || undefined,
        });
        if (!res.ok) throw new Error(res.error ?? "Не удалось создать узел");
        notify("Узел создан", "success");
      }
      setEditOpen(false);
      const parentId =
        editing?.ID_PARENT != null
          ? Number(editing.ID_PARENT)
          : (parentForNew?.ID ?? null);
      const children = await fetchIcd10Children(parentId);
      setNodes((n) =>
        parentId != null
          ? { ...n, [parentId]: children }
          : { ...n, root: children },
      );
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Icd10Item) {
    if (
      !confirm(`Удалить «${item.MKB_CODE} ${item.MKB_NAME}» и всех потомков?`)
    )
      return;
    const used = await isIcd10UsedInSmp(item.ID);
    if (used) {
      notify(
        "Код используется в SMP_ICD10 — сначала удалите его оттуда",
        "error",
      );
      return;
    }
    const res = await deleteIcd10Subtree(item.ID);
    if (!res.ok) {
      notify(`Ошибка удаления: ${res.error}`, "error");
      return;
    }
    notify(`Удалено узлов: ${res.deleted}`, "success");
    const parentId = item.ID_PARENT != null ? Number(item.ID_PARENT) : null;
    const children = await fetchIcd10Children(parentId);
    setNodes((n) =>
      parentId != null
        ? { ...n, [parentId]: children }
        : { ...n, root: children },
    );
  }

  async function handleHide(item: Icd10Item) {
    const ok = await hideIcd10Node(item.ID);
    if (ok) notify("Скрыто", "success");
    else notify("Не удалось скрыть", "error");
  }
  async function handleShow(item: Icd10Item) {
    const ok = await showIcd10Node(item.ID);
    if (ok) notify("Показано", "success");
    else notify("Не удалось показать", "error");
  }

  function renderNode(item: Icd10Item, depth: number) {
    const id = item.ID;
    const isExpanded = expanded.has(id);
    const isLoading = loadingNodes.has(id);
    const children = nodes[id];
    const isLeaf = parentIdsLoaded && !parentIds.has(id);

    return (
      <div
        key={id}
        className="call-card__node"
        style={{ paddingLeft: depth * 12 }}
      >
        <div className="flex items-center gap-2">
          <button
            className="call-card__node-btn flex-1 text-left"
            onClick={() => toggleNode(item)}
            type="button"
          >
            <span className="call-card__node-code">{item.MKB_CODE}</span>
            <span className="call-card__node-name">{item.MKB_NAME}</span>
            {!isLeaf &&
              (isLoading ? (
                <span className="call-card__node-loading">…</span>
              ) : (
                <span
                  className={`call-card__node-arrow${isExpanded ? " call-card__node-arrow--expanded" : ""}`}
                >
                  ▶
                </span>
              ))}
          </button>
          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => openCreate(item)}
              type="button"
              title="Добавить подгруппу"
            >
              ＋
            </button>
            <button
              onClick={() => openEdit(item)}
              type="button"
              title="Переименовать"
            >
              ✎
            </button>
            <button
              onClick={() => handleHide(item)}
              type="button"
              title="Скрыть"
            >
              ◌
            </button>
            <button
              onClick={() => handleShow(item)}
              type="button"
              title="Показать"
            >
              ◉
            </button>
            <button
              onClick={() => handleDelete(item)}
              type="button"
              title="Удалить"
            >
              🗑
            </button>
            <button
              onClick={() => onOpenCallCard(item)}
              type="button"
              title="Настроить карту"
            >
              ⚙
            </button>
          </div>
        </div>
        {isExpanded && children && children.length > 0 && (
          <div className="call-card__node-children">
            {children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  return (
    <main className="call-card">
      <header className="call-header call-card__header">
        <div className="call-card__header-inner">
          <div className="call-card__topbar">
            <button
              aria-label="Назад"
              className="call-card__back"
              onClick={onBack}
              type="button"
            >
              ←
            </button>
            <div className="call-card__brand">
              <p className="call-card__brand-top">Medic</p>
              <p className="call-card__brand-bottom">Редактор МКБ-10</p>
            </div>
            <span className="call-card__doc-icon">🛠</span>
          </div>
          <h1 className="call-card__title">Редактор справочника МКБ-10</h1>
          <p className="call-card__subtitle">Редактирование дерева кодов</p>

          <label className="call-card__search">
            <input
              className="call-card__search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по коду или названию…"
            />
          </label>

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className="call-card__btn-edit"
              onClick={() => openCreate(null)}
            >
              + Корневой класс
            </button>
          </div>
        </div>
      </header>

      <div className="call-card__body">
        {!searchMode && (
          <section>
            <div className="call-card__list-header">
              <h2 className="call-card__list-title">Классы МКБ-10</h2>
              <span className="call-card__list-count">
                {(nodes.root ?? []).length}
              </span>
            </div>
            <div className="call-card__list">
              {loadingNodes.has("root") ? (
                <p className="call-card__list-loading">Загрузка…</p>
              ) : (
                (nodes.root ?? []).map((item) => renderNode(item, 0))
              )}
            </div>
          </section>
        )}

        {searchMode && (
          <section>
            <div className="call-card__list-header">
              <h2 className="call-card__list-title">
                {searching ? "Поиск…" : "Найдено"}
              </h2>
              <span className="call-card__list-count">
                {searchResults.length}
              </span>
            </div>
            <div className="call-card__list">
              {searchResults.map((item) => (
                <div key={item.ID} className="call-card__search-item">
                  <span className="call-card__code">{item.MKB_CODE}</span>
                  <span className="call-card__search-name">
                    {item.MKB_NAME}
                  </span>
                  <div className="ml-auto flex gap-1">
                    <button onClick={() => openEdit(item)} type="button">
                      ✎
                    </button>
                    <button onClick={() => handleDelete(item)} type="button">
                      🗑
                    </button>
                    <button onClick={() => onOpenCallCard(item)} type="button">
                      ⚙
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-[16px] font-extrabold">
              {editing ? "Редактирование узла" : "Новый узел"}
            </h3>
            {parentForNew && (
              <p className="mt-1 text-[12px] text-slate-500">
                Родитель: {parentForNew.MKB_CODE} {parentForNew.MKB_NAME}
              </p>
            )}
            <div className="mt-4 space-y-3">
              <label className="block text-[12px] text-slate-500">
                Код МКБ *
                <input
                  type="text"
                  value={form.MKB_CODE}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, MKB_CODE: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px]"
                />
              </label>
              <label className="block text-[12px] text-slate-500">
                Название *
                <input
                  type="text"
                  value={form.MKB_NAME}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, MKB_NAME: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px]"
                />
              </label>
              <label className="block text-[12px] text-slate-500">
                REC_CODE (опционально, иначе сгенерируется)
                <input
                  type="text"
                  value={form.REC_CODE}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, REC_CODE: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px]"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                disabled={saving}
                className="rounded-lg bg-slate-100 px-4 py-2 text-[13px] font-bold text-slate-600"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-[#173653] px-4 py-2 text-[13px] font-bold text-white"
              >
                {saving ? "Сохранение…" : "Сохранить"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
