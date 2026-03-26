import React, { useLayoutEffect, useRef, useState } from 'react';
import { Button, Tooltip } from '@patternfly/react-core';

/** Max characters shown before "..." for API key names in lists and headings. */
export const API_KEY_NAME_DISPLAY_MAX_LEN = 20;

/** Same limit for Owner, API, and other table cells. */
export const TABLE_CELL_DISPLAY_MAX_LEN = API_KEY_NAME_DISPLAY_MAX_LEN;

/**
 * @param {string|null|undefined} value
 * @param {number} [maxLen]
 * @returns {{ display: string, full: string, isTruncated: boolean }}
 */
export function getTruncatedTableDisplay(value, maxLen = TABLE_CELL_DISPLAY_MAX_LEN) {
  const s = value == null ? '' : String(value);
  if (s.length <= maxLen) {
    return { display: s, full: s, isTruncated: false };
  }
  return {
    display: `${s.slice(0, maxLen)}...`,
    full: s,
    isTruncated: true
  };
}

/**
 * @param {string|null|undefined} name
 * @returns {{ display: string, full: string, isTruncated: boolean }}
 */
export function getApiKeyNameTableDisplay(name) {
  return getTruncatedTableDisplay(name, API_KEY_NAME_DISPLAY_MAX_LEN);
}

const fullTextWrapStyle = {
  whiteSpace: 'normal',
  wordBreak: 'break-word',
  overflowWrap: 'anywhere'
};

/**
 * Inline API key name; if truncated with "...", full value is shown in a Tooltip on hover/focus.
 * Set `truncate={false}` for detail pages and anywhere the full name must show with no tooltip.
 */
export function ApiKeyNameText({ name, style, className, truncate = true }) {
  if (!truncate) {
    const text = name == null ? '' : String(name);
    return (
      <span style={{ ...fullTextWrapStyle, ...style }} className={className}>
        {text}
      </span>
    );
  }
  const { display, full, isTruncated } = getApiKeyNameTableDisplay(name);
  const span = (
    <span style={style} className={className} tabIndex={isTruncated ? 0 : undefined}>
      {display}
    </span>
  );
  return isTruncated ? <Tooltip content={full}>{span}</Tooltip> : span;
}

/**
 * Plain table cell text: max length + "...", full string in Tooltip when truncated.
 */
export function TruncatedTableText({ text, maxLen, style, className }) {
  const { display, full, isTruncated } = getTruncatedTableDisplay(text, maxLen);
  const span = (
    <span style={style} className={className} tabIndex={isTruncated ? 0 : undefined}>
      {display}
    </span>
  );
  return isTruncated ? <Tooltip content={full}>{span}</Tooltip> : span;
}

const useCaseTwoLineStyle = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  wordBreak: 'break-word',
  overflowWrap: 'anywhere',
  maxWidth: '100%',
  width: '100%',
  boxSizing: 'border-box',
  color: 'var(--pf-t--global--text--color--subtle)'
};

/**
 * Table cell: at most two lines; overflow ends with "…" on the second line.
 * Tooltip with full text only when content is clamped (not when it fits in two lines).
 */
export function UseCaseTwoLineCell({ text, style, className }) {
  const ref = useRef(null);
  const [isClamped, setIsClamped] = useState(false);
  const full = text == null ? '' : String(text);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const node = ref.current;
      if (!node) return;
      const sh = node.scrollHeight;
      const ch = node.clientHeight;
      setIsClamped(sh > ch + 0.5);
    };
    update();
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(update);
    });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ro?.disconnect();
    };
  }, [full]);

  const span = (
    <span
      ref={ref}
      style={{ ...useCaseTwoLineStyle, ...style }}
      className={className}
      tabIndex={isClamped ? 0 : undefined}
    >
      {full}
    </span>
  );

  return isClamped ? (
    <Tooltip content={full}>
      <span style={{ display: 'block', minWidth: 0, maxWidth: '100%' }}>{span}</span>
    </Tooltip>
  ) : (
    <span style={{ display: 'block', minWidth: 0, maxWidth: '100%' }}>{span}</span>
  );
}

/**
 * Link-style table cell (API name, etc.): truncated label with Tooltip when needed.
 */
export function TruncatedTableLink({ text, href = '#', maxLen, onClick, ...buttonProps }) {
  const { display, full, isTruncated } = getTruncatedTableDisplay(text, maxLen);
  const btn = (
    <Button variant="link" isInline component="a" href={href} onClick={onClick} {...buttonProps}>
      {display}
    </Button>
  );
  return isTruncated ? <Tooltip content={full}>{btn}</Tooltip> : btn;
}
