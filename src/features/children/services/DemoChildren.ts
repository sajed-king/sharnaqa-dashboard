import { DEMO_CHILD_OWNER_ID, initialChildren } from "../data/childrendata";
import type {
  Child,
  CreateChildRequest,
  UpdateChildRequest,
} from "../types/child";

const STORAGE_KEY = "sharnaqa-demo-children";

type DemoChildrenState = {
  children: Child[];
  nextId: number;
};

function readState(): DemoChildrenState {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored !== null) {
    return JSON.parse(stored) as DemoChildrenState;
  }

  return {
    children: initialChildren,
    nextId: Math.max(0, ...initialChildren.map((child) => child.id)) + 1,
  };
}

function findChild(children: Child[], id: number): Child {
  const child = children.find((record) => record.id === id);

  if (!child) {
    throw new Error("الطفل غير موجود.");
  }

  return child;
}

async function updateState(
  update: (state: DemoChildrenState) => DemoChildrenState,
): Promise<void> {
  const write = () => {
    const state = update(readState());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };

  if (navigator.locks) {
    await navigator.locks.request(STORAGE_KEY, write);
  } else {
    write();
  }
}

export const demoChildren = {
  list(): Child[] {
    return readState().children;
  },

  get(id: number): Child {
    return findChild(readState().children, id);
  },

  create(values: CreateChildRequest): Promise<void> {
    return updateState(({ children, nextId }) => {
      const now = new Date().toISOString();
      const child: Child = {
        ...values,
        id: nextId,
        userId: DEMO_CHILD_OWNER_ID,
        stylePrefs: values.stylePrefs ?? null,
        createdAt: now,
        updatedAt: now,
      };

      return { children: [child, ...children], nextId: nextId + 1 };
    });
  },

  update(id: number, values: UpdateChildRequest): Promise<void> {
    return updateState(({ children, nextId }) => {
      const child = findChild(children, id);
      const updatedChild: Child = {
        ...child,
        name: values.name ?? child.name,
        birthDate: values.birthDate ?? child.birthDate,
        height: values.height ?? child.height,
        stylePrefs: values.stylePrefs ?? child.stylePrefs,
        updatedAt: new Date().toISOString(),
      };

      return {
        children: children.map((record) => (record.id === id ? updatedChild : record)),
        nextId,
      };
    });
  },

  remove(id: number): Promise<void> {
    return updateState(({ children, nextId }) => ({
      children: children.filter((child) => child.id !== id),
      nextId,
    }));
  },
};
