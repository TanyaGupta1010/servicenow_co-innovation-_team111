import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CaseStoreProvider, useCaseStore } from './caseStore';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type StoreApi = ReturnType<typeof useCaseStore>;

function mountStore() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  let latestStore: StoreApi | null = null;

  const Probe: React.FC = () => {
    const store = useCaseStore();
    useEffect(() => {
      latestStore = store;
    }, [store]);
    return null;
  };

  const root = createRoot(container);
  act(() => {
    root.render(
      <CaseStoreProvider>
        <Probe />
      </CaseStoreProvider>
    );
  });

  return {
    getStore: () => {
      if (!latestStore) throw new Error('Store not mounted');
      return latestStore;
    },
    cleanup: () => {
      act(() => root.unmount());
      container.remove();
    },
  };
}

describe('CaseStore shared state & internal transfers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates a case, transfers it between departments preserving ID & concern, updates statuses, and persists to localStorage', () => {
    const mounted = mountStore();
    const initialCount = mounted.getStore().cases.length;

    let createdId = '';
    act(() => {
      const created = mounted.getStore().createCase({
        subject: 'Scholarship amount not credited',
        originalConcern:
          'My scholarship has been approved, but the amount has not been credited to my bank account.',
        category: 'Scholarships & Financial Aid',
        department: 'Student Affairs',
        priority: 'Medium',
      });
      createdId = created.id;
    });

    expect(createdId).toBe('CC-1043');
    expect(mounted.getStore().cases.length).toBe(initialCount + 1);

    // Transfer from Student Affairs -> Finance Department
    act(() => {
      mounted.getStore().transferCase({
        caseId: createdId,
        toDepartment: 'Finance Department',
        reason: 'Bank disbursement is processed by Finance Department.',
        internalNote: 'Verified scholarship approval letter.',
      });
    });

    const transferred = mounted.getStore().cases.find((c) => c.id === createdId)!;
    expect(transferred.currentDepartment).toBe('Finance Department');
    expect(transferred.initialDepartment).toBe('Student Affairs');
    expect(transferred.originalConcern).toContain('approved, but the amount has not been credited');
    expect(transferred.transferCount).toBe(1);
    expect(transferred.transferredFromDepartments).toContain('Student Affairs');

    // Request More Info -> Student replies -> Resolve
    act(() => {
      mounted.getStore().updateCaseStatus({
        caseId: createdId,
        status: 'More Information Needed',
        infoRequestMessage: 'Please confirm last 4 digits of bank account.',
      });
    });
    expect(mounted.getStore().cases.find((c) => c.id === createdId)!.status).toBe(
      'More Information Needed'
    );

    act(() => {
      mounted.getStore().submitStudentReply(createdId, 'Account ends in 4821.');
    });
    expect(mounted.getStore().cases.find((c) => c.id === createdId)!.status).toBe('Under Review');

    act(() => {
      mounted.getStore().addInternalNote(createdId, 'NEFT batch scheduled for evening.');
      mounted.getStore().updateCaseStatus({
        caseId: createdId,
        status: 'Resolved',
        resolutionMessage: 'Credited via NEFT.',
      });
    });
    const resolved = mounted.getStore().cases.find((c) => c.id === createdId)!;
    expect(resolved.status).toBe('Resolved');
    expect(resolved.resolvedAt).toBeDefined();

    mounted.cleanup();

    // Remount and confirm localStorage persistence
    const remounted = mountStore();
    const persisted = remounted.getStore().cases.find((c) => c.id === createdId);
    expect(persisted).toBeDefined();
    expect(persisted?.currentDepartment).toBe('Finance Department');
    expect(persisted?.status).toBe('Resolved');
    remounted.cleanup();
  });
});
