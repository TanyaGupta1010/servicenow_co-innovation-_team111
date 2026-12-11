import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : el instanceof HTMLSelectElement
        ? window.HTMLSelectElement.prototype
        : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) {
    setter.call(el, value);
  } else {
    el.value = value;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function findButton(container: HTMLElement, textIncludes: string, exact = false): HTMLButtonElement {
  const btn = Array.from(container.querySelectorAll('button')).find((b) =>
    exact ? b.textContent?.trim() === textIncludes : b.textContent?.includes(textIncludes)
  );
  if (!btn) {
    throw new Error(`Button ${exact ? 'matching' : 'containing'} "${textIncludes}" not found`);
  }
  return btn;
}

describe('CampusConnect Full End-to-End UI Workflow', () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '#/';
    (globalThis as unknown as { ResizeObserver: typeof MockResizeObserver }).ResizeObserver =
      MockResizeObserver;
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<App />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.useRealTimers();
  });

  it('executes complete Riya workflow, department transfer, status resolution, analytics, and localStorage persistence', () => {
    vi.useFakeTimers();

    // 1. Landing Page -> Verify updated branding & removed sections -> Click "Get Help"
    expect(container.textContent).toContain('One concern. One connected university.');
    expect(container.textContent).toContain(
      'One concern. One connected university. One resolution journey.'
    );
    expect(container.textContent?.toLowerCase()).not.toContain('no wrong door');
    expect(container.textContent?.toLowerCase()).not.toContain('how it works');
    expect(container.textContent?.toLowerCase()).not.toContain('core principle');
    act(() => {
      findButton(container, 'Get Help').click();
    });

    // 2. Student Support Chat -> Submit scholarship query
    expect(container.textContent).toContain('Student Support Assistant');
    const chatInput = container.querySelector('textarea') as HTMLTextAreaElement;
    act(() => {
      setNativeValue(
        chatInput,
        'My scholarship has been approved, but the amount has not been credited to my bank account.'
      );
    });
    act(() => {
      (container.querySelector('button[aria-label="Send message"]') as HTMLButtonElement).click();
    });
    act(() => {
      vi.advanceTimersByTime(350);
    });

    expect(container.textContent).toContain('Scholarships & Financial Aid');
    expect(container.textContent).toContain('Finance Department');

    // Follow-up details
    act(() => {
      setNativeValue(
        container.querySelector('textarea') as HTMLTextAreaElement,
        'Merit Scholarship approved on 18 Nov 2026'
      );
    });
    act(() => {
      (container.querySelector('button[aria-label="Send message"]') as HTMLButtonElement).click();
    });
    act(() => {
      vi.advanceTimersByTime(350);
    });

    expect(container.textContent).toContain('Case Summary Preview');
    act(() => {
      findButton(container, 'Confirm & Submit Case').click();
    });

    expect(container.textContent).toContain('Case Created Successfully');
    expect(container.textContent).toContain('CC-1043');

    // 3. My Requests -> Search & Filter
    act(() => {
      findButton(container, 'My Requests').click();
    });
    expect(container.textContent).toContain('CC-1043');
    expect(container.textContent).toContain('CC-1042');

    const searchInput = container.querySelector(
      'input[placeholder*="Search by Case ID"]'
    ) as HTMLInputElement;
    act(() => {
      setNativeValue(searchInput, 'CC-1042');
    });
    const filteredTbody = container.querySelector('tbody')?.textContent ?? '';
    expect(filteredTbody).toContain('CC-1042');
    expect(filteredTbody).not.toContain('CC-1043');

    act(() => {
      setNativeValue(searchInput, '');
    });
    expect(container.textContent).toContain('CC-1043');

    // 4. Department View (Student Affairs) -> Open CC-1042 -> Transfer to Finance Department
    act(() => {
      findButton(container, 'Department', true).click();
    });
    expect(container.textContent).toContain('Student Affairs');
    expect(container.textContent).toContain('CC-1042');

    const cc1042Row = Array.from(container.querySelectorAll('tr')).find((tr) =>
      tr.textContent?.includes('CC-1042')
    );
    expect(cc1042Row).toBeDefined();
    act(() => {
      cc1042Row!.click();
    });

    expect(container.textContent).toContain(
      'My scholarship has been approved, but the amount has not been credited to my bank account.'
    );

    act(() => {
      findButton(container, 'Transfer Case').click();
    });

    const transferModalTitle = container.querySelector('#transfer-modal-title');
    expect(transferModalTitle?.textContent).toContain('Internal Case Transfer');

    const destSelect = container.querySelector('#dest-department') as HTMLSelectElement;
    act(() => {
      setNativeValue(destSelect, 'Finance Department');
    });

    const reasonInput = container.querySelector('#transfer-reason') as HTMLTextAreaElement;
    act(() => {
      setNativeValue(
        reasonInput,
        'Scholarship bank disbursement is processed by Finance Department.'
      );
    });

    act(() => {
      findButton(container, 'Confirm Transfer').click();
    });

    // Verify removed from Student Affairs active incoming queue
    act(() => {
      (container.querySelector('button[aria-label="Back to department queue"]') as HTMLButtonElement).click();
    });
    const studentAffairsRows = Array.from(container.querySelectorAll('tbody tr'));
    expect(studentAffairsRows.some((r) => r.textContent?.includes('CC-1042'))).toBe(false);
    expect(container.textContent).toContain('1 case transferred out');

    // Switch desk to Finance Department -> verify CC-1042 appears
    const deskSelect = container.querySelector('#dept-desk-select') as HTMLSelectElement;
    act(() => {
      setNativeValue(deskSelect, 'Finance Department');
    });

    const financeRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>('tbody tr')
    ).find((tr) => tr.textContent?.includes('CC-1042'));
    expect(financeRow).toBeDefined();

    // Open CC-1042 in Finance Department -> verify ID & original concern -> update status -> add internal note -> resolve
    act(() => {
      financeRow!.click();
    });
    expect(container.textContent).toContain('CC-1042');
    expect(container.textContent).toContain(
      'My scholarship has been approved, but the amount has not been credited to my bank account.'
    );

    // Add internal note
    const noteTextarea = container.querySelector(
      'textarea[placeholder*="Record verification check"]'
    ) as HTMLTextAreaElement;
    act(() => {
      setNativeValue(noteTextarea, 'Verified NEFT bank account ending in 4821.');
    });
    act(() => {
      findButton(container, 'Add Internal Note').click();
    });
    expect(container.textContent).toContain('Verified NEFT bank account ending in 4821.');

    // Update status to Under Review
    const statusSelect = container.querySelector('#status-select') as HTMLSelectElement;
    act(() => {
      setNativeValue(statusSelect, 'Under Review');
    });
    act(() => {
      setNativeValue(
        container.querySelector('#status-message') as HTMLTextAreaElement,
        'Finance started disbursement verification.'
      );
    });
    act(() => {
      findButton(container, 'Save Status Update').click();
    });
    expect(container.textContent).toContain('Finance started disbursement verification.');

    // Resolve CC-1042
    act(() => {
      setNativeValue(statusSelect, 'Resolved');
    });
    act(() => {
      setNativeValue(
        container.querySelector('#status-message') as HTMLTextAreaElement,
        'Scholarship amount credited via NEFT.'
      );
    });
    act(() => {
      findButton(container, 'Save Status Update').click();
    });
    expect(container.textContent).toContain('Case Marked Resolved');

    // 5. Switch back to Student View -> check Dashboard & CC-1042 details
    act(() => {
      findButton(container, 'Student', true).click();
    });
    expect(container.textContent).toContain('Good morning, Riya');
    const cc1042StudentRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>('tbody tr')
    ).find((tr) => tr.textContent?.includes('CC-1042'));
    expect(cc1042StudentRow?.textContent).toContain('Finance Department');
    expect(cc1042StudentRow?.textContent).toContain('Resolved');

    act(() => {
      cc1042StudentRow!.click();
    });
    expect(container.textContent).toContain('CC-1042');
    expect(container.textContent).toContain('Scholarship amount credited via NEFT.');
    expect(container.textContent).toContain(
      'Internally transferred from Student Affairs to Finance Department'
    );

    // 6. Test More Information Needed student reply on CC-1039
    act(() => {
      findButton(container, 'My Requests').click();
    });
    const cc1039Row = Array.from(
      container.querySelectorAll<HTMLTableRowElement>('tbody tr')
    ).find((tr) => tr.textContent?.includes('CC-1039'));
    expect(cc1039Row).toBeDefined();
    act(() => {
      cc1039Row!.click();
    });
    expect(container.textContent).toContain('Academic Office requested additional information');
    const replyBox = container.querySelector(
      'textarea[placeholder*="Write your reply"]'
    ) as HTMLTextAreaElement;
    act(() => {
      setNativeValue(replyBox, 'Signed by Prof. Rao on 28 Nov.');
    });
    act(() => {
      findButton(container, 'Send Response to Academic Office').click();
    });
    expect(container.textContent).toContain('Student provided requested information');

    // 7. Management Analytics View
    act(() => {
      findButton(container, 'Management', true).click();
    });
    expect(container.textContent).toContain('CampusConnect Analytics & SLA Health');
    expect(container.textContent).toContain('12'); // 11 initial + CC-1043

    // 8. Simulate browser reload -> localStorage persistence check
    act(() => {
      root.unmount();
    });
    window.location.hash = '#/student/requests/CC-1042';
    root = createRoot(container);
    act(() => {
      root.render(<App />);
    });
    expect(container.textContent).toContain('CC-1042');
    expect(container.textContent).toContain('Finance Department');
    expect(container.textContent).toContain('Resolved');
    expect(container.textContent).toContain('Scholarship amount credited via NEFT.');
  });
});
