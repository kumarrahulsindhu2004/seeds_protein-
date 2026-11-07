export const ORDER_STATUSES = [
  { value: 'PENDING', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const ORDER_STAGE_FLOW = [
  { value: 'PENDING', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
];

export function getOrderStageIndex(status) {
  return ORDER_STAGE_FLOW.findIndex((item) => item.value === status);
}

export function buildOrderStageTimeline(order) {
  const history = Array.isArray(order?.statusHistory) ? order.statusHistory : [];
  const historyByStatus = new Map();
  history.forEach((entry) => {
    if (!historyByStatus.has(entry.status)) {
      historyByStatus.set(entry.status, entry);
    }
  });

  if (order?.status === 'CANCELLED') {
    const stages = [];
    if (!historyByStatus.has('PENDING')) {
      stages.push({
        value: 'PENDING',
        label: 'Placed',
        note: 'Order placed',
        changedAt: order?.createdAt,
        state: 'done',
      });
    }
    history.forEach((entry) => {
      stages.push({
        value: entry.status,
        label: formatOrderStatus(entry.status),
        note: entry.note || formatOrderStatus(entry.status),
        changedAt: entry.changedAt,
        state: entry.status === 'CANCELLED' ? 'current' : 'done',
      });
    });
    if (!history.some((entry) => entry.status === 'CANCELLED')) {
      stages.push({
        value: 'CANCELLED',
        label: 'Cancelled',
        note: 'Order cancelled',
        changedAt: null,
        state: 'current',
      });
    }
    return { cancelled: true, stages };
  }

  // Full tracking path for active orders.
  let currentIndex = getOrderStageIndex(order?.status);
  if (currentIndex < 0) {
    currentIndex = 0;
  }

  const stages = ORDER_STAGE_FLOW.map((stage, index) => {
    const entry = historyByStatus.get(stage.value);
    let state = 'todo';
    if (index < currentIndex) {
      state = 'done';
    } else if (index === currentIndex) {
      state = 'current';
    }

    let changedAt = entry?.changedAt || null;
    if (!changedAt && stage.value === 'PENDING') {
      changedAt = order?.createdAt || null;
    }
    // If history jumped (e.g. Placed -> Delivered), mark earlier reached stages done with date when available.
    if (!changedAt && index <= currentIndex && history.length > 0) {
      const latest = history[history.length - 1];
      if (latest?.status === order?.status) {
        changedAt = index === currentIndex ? latest.changedAt : null;
      }
    }

    return {
      value: stage.value,
      label: stage.label,
      note: entry?.note || stage.label,
      changedAt,
      state,
    };
  });

  return { cancelled: false, stages };
}

export const COD_STATUSES = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'COLLECTED', label: 'Collected' },
];

export function formatOrderStatus(status) {
  return ORDER_STATUSES.find((item) => item.value === status)?.label || status || 'Placed';
}

export function formatCodStatus(status) {
  if (status === 'COLLECTED' || status === 'PAID') {
    return 'Collected';
  }
  if (status === 'FAILED') {
    return 'Failed';
  }
  return 'Pending';
}

export function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export function formatDate(value) {
  if (!value) {
    return '';
  }
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
