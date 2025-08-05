/*
 * @Author: bruce
 * @Date: 2024-09-14 13:15:46
 * @FilePath: /seek-fish-taro/src/libs/eventBus.ts
 * @Description:
 */
// Utilizing this small, dependency-free, ~100-line library
import { IGoods } from '@/components/SFGoods/types';
import { ISearchGoodsItem } from '@/pages/goods/create/type';
import { IAddress } from '@/pages/order/address/hook';
import { IBtnItem } from '@/pages/order/types';
import { ICardInfo, IPaymentCardInfo } from '@/pages/user/types';
import mitt from 'mitt';
import { useEffect } from 'react';

// Mapping events to their payloads
// TypeScript ensures correct event and payload usage
// Also serves as documentation for supported events
interface IEventsMap {
  // Event 'modalOpen' expects 'content' and optional 'url'
  // I name events with [module][action] format
  swipeOpen: string;
  'goods-favorite': {
    spuId: number;
    favorite: 0 | 1;
  };
  'add-address': void;
  'refresh-order-list': { id: number; btnItem: IBtnItem };
  'refresh-recycle-list': { id: number; action?: string; isDelete?: boolean };
  'refresh-entrusted-order-list': { commissionOrderNo: string };
  'select-address': {
    address: IAddress;
  };
  'user-login': {
    isLogin: boolean;
  };
  'bank-add': void;
  'receive-new-message': { list: any[] };
  'receive-new-conversation': { list: any[] };
  'receive-conversation-change': { list: any[] };
  'websocket-connect-success': void;
  'cart-update': void;
  'refresh-sell-page': void;
  'show-toast': {
    title: string;
    icon: 'success' | 'error' | 'none';
    duration: number;
  };
  'network-change': {
    isConnected: boolean;
  };
  'select-bank': ICardInfo | IPaymentCardInfo;
  'receive-base-service': { info: any };
  'refresh-library-page': void;
  'crop-upload-image': {
    url: string;
    id: number;
  };
  'scan-goods-result': ISearchGoodsItem;
  'refresh-goodsMove-page': void;
}

// Emitting a global event to the bus
export function emit<T extends keyof IEventsMap>(event: T, ...payload: IEventArguments<T>) {
  if (typeof window !== 'undefined') {
    eventBus.emit(event, ...payload);
  } else {
    console.warn('emit called in server mode');
  }
}

// Hook for subscribing and unsubscribing to events
export function useEventBus<T extends keyof IEventsMap>(
  eventName: T,
  handler: (...payload: IEventArguments<T>) => void,
) {
  useEffect(() => {
    eventBus.on(eventName, handler);
    return () => eventBus.off(eventName, handler);
  }, [eventName, handler]);
}

// TypeScript helper type for matching an event with its payload type
// The most ✨  magical part of this file
type IEventArguments<T extends keyof IEventsMap> = null extends IEventsMap[T]
  ? []
  : [IEventsMap[T]];

// Creating one global instance of mitt
// This is an implementation detail
const eventBus = mitt() as {
  emit<T extends keyof IEventsMap>(e: T, ...p: IEventArguments<T>): void;
  on<T extends keyof IEventsMap>(e: T, f: (...p: IEventArguments<T>) => void): void;
  off<T extends keyof IEventsMap>(e: T, f: (...p: IEventArguments<T>) => void): void;
};
