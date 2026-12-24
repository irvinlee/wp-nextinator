'use client';

import { type KeyboardEvent, type ReactNode, useRef, useState } from 'react';
import styles from './tabs.module.css';

type Props = {
  id: string;
  labels: string[];
  panels: ReactNode[];
  classNames: { root: string; list: string; tab: string; panel: string };
};

/** Arrow keys, Home and End move between tabs. Enter, Space or a click opens one. */
export function Tabs({ id, labels, panels, classNames }: Props) {
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function moveFocus(event: KeyboardEvent) {
    const last = labels.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: focused === last ? 0 : focused + 1,
      ArrowLeft: focused === 0 ? last : focused - 1,
      ArrowDown: focused === last ? 0 : focused + 1,
      ArrowUp: focused === 0 ? last : focused - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setFocused(target);
    tabs.current[target]?.focus();
  }

  function open(index: number) {
    setActive(index);
    setFocused(index);
  }

  return (
    <div className={classNames.root}>
      <div className={`${styles.list} ${classNames.list}`} role="tablist" onKeyDown={moveFocus}>
        {labels.map((label, index) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: the tabs never change
            key={index}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${id}-${index}`}
            aria-controls={`panel-${id}-${index}`}
            aria-selected={index === active}
            tabIndex={index === focused ? 0 : -1}
            className={`${styles.tab} ${classNames.tab}`}
            style={{ order: index * 2 }}
            onClick={() => open(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {panels.map((panel, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: the tabs never change
          key={index}
          role="tabpanel"
          id={`panel-${id}-${index}`}
          aria-labelledby={`tab-${id}-${index}`}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: lets keyboard users scroll a panel without links
          tabIndex={0}
          hidden={index !== active}
          className={`${styles.panel} ${classNames.panel}`}
          style={{ order: index * 2 + 1 }}
        >
          {panel}
        </div>
      ))}
    </div>
  );
}
