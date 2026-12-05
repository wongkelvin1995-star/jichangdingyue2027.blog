import type { CompatStatus, SubscriptionStatus } from '../types';

export const SUB_STATUS: Record<SubscriptionStatus, { label: string; tone: string }> = {
  supported: { label: '支持第三方订阅', tone: 'ok' },
  partial: { label: '部分套餐支持第三方订阅', tone: 'warn' },
  contact: { label: '需联系客服获取第三方订阅', tone: 'warn' },
  'official-only': { label: '仅支持官方客户端', tone: 'off' },
  unknown: { label: '当前资料不足，无法确认', tone: 'muted' },
};

export const COMPAT: Record<CompatStatus, { label: string; tone: string }> = {
  yes: { label: '已确认支持', tone: 'ok' },
  plan: { label: '指定套餐支持', tone: 'warn' },
  contact: { label: '需联系客服', tone: 'warn' },
  no: { label: '不支持', tone: 'off' },
  unknown: { label: '资料不足', tone: 'muted' },
};

export const OS_LABEL: Record<string, string> = {
  windows: 'Windows', macos: 'macOS', android: 'Android', ios: 'iOS', linux: 'Linux', router: '路由器',
};

export const NA = '资料未说明';
