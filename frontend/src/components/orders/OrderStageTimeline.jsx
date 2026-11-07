import { buildOrderStageTimeline, formatDate } from '../../utils/orderLabels';

function OrderStageTimeline({ order }) {
  const timeline = buildOrderStageTimeline(order);

  if (!timeline.stages.length) {
    return null;
  }

  return (
    <div
      className={`sk-order-timeline sk-order-timeline-row${timeline.cancelled ? ' sk-order-timeline-cancelled' : ''}`}
    >
      <p className="sk-order-timeline-label">Order tracking</p>
      <ol className="sk-order-timeline-track">
        {timeline.stages.map((stage, index) => (
          <li
            key={`${stage.value}-${index}`}
            className={`sk-order-timeline-step is-${stage.state}`}
          >
            <span className="sk-order-timeline-dot" aria-hidden="true" />
            <strong>{stage.label}</strong>
            {stage.changedAt ? (
              <time>{formatDate(stage.changedAt)}</time>
            ) : (
              <span>
                {stage.state === 'todo' ? 'Pending' : stage.state === 'current' ? 'In progress' : 'Completed'}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default OrderStageTimeline;
