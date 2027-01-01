"use client";

import * as React from "react";
import { Bell, Check, AlertTriangle, AlertCircle, ShoppingBag, Truck } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MOCK_NOTIFICATIONS } from "@/data/mock/dashboard-data";
import { cn } from "@/lib/utils";
import { SHOP } from "@/lib/shop";

export function NotificationsPopover() {
  const [notifications, setNotifications] = React.useState(MOCK_NOTIFICATIONS);
  const [open, setOpen] = React.useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "destructive":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "success":
        return <ShoppingBag className="h-4 w-4 text-emerald-500" />;
      default:
        return <Truck className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:text-[#111B35] hover:bg-slate-100 transition-colors duration-150 outline-none dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-80 sm:w-96 p-0 rounded-2xl shadow-xl border-slate-200 dark:border-slate-800"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm text-[#111B35] dark:text-white">
              Notifications
            </h4>
            {unreadCount > 0 && (
              <span className="bg-blue-50 text-[#155DFC] text-xs px-2 py-0.5 rounded-full font-medium dark:bg-blue-950/60 dark:text-blue-300">
                {unreadCount} nouvelles
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-xs text-[#155DFC] hover:underline flex items-center gap-1 font-medium"
            >
              <Check className="h-3.5 w-3.5" />
              Tout marquer comme lu
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={cn(
                "p-3.5 flex gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer",
                notif.unread && "bg-blue-50/40 dark:bg-blue-950/20"
              )}
            >
              <div className="mt-0.5 shrink-0">
                <div className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-xs dark:bg-slate-800 dark:border-slate-700">
                  {getNotificationIcon(notif.type)}
                </div>
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#111B35] dark:text-white">
                    {notif.title}
                  </p>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {notif.time}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
                  {notif.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-2.5 text-center border-t border-slate-100 bg-slate-50/60 text-xs text-slate-400 dark:bg-slate-900/50 dark:border-slate-800">
          Système d&apos;alertes magasin {SHOP.name}
        </div>
      </PopoverContent>
    </Popover>
  );
}
