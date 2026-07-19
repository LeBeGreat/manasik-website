import { infoEmbed, errorEmbed, nowPlayingEmbed, controlButtons } from '../utils/embeds.js';

function textChannel(queue) {
  return queue.metadata?.channel ?? null;
}

export function registerPlayerEvents(player) {
  player.on('error', (error) => {
    console.error('player internal error:', error.message);
  });

  player.extractors.on('error', (_context, extractor, error) => {
    console.error(`extractor error (${extractor?.identifier ?? 'unknown'}):`, error?.message ?? error);
  });

  player.events.on('playerStart', (queue, track) => {
    textChannel(queue)
      ?.send({ embeds: [nowPlayingEmbed(queue, track)], components: [controlButtons(queue)] })
      .catch(() => {});
  });

  player.events.on('emptyQueue', (queue) => {
    textChannel(queue)
      ?.send({ embeds: [infoEmbed('خلصت القائمة! أضف أغاني بـ `/play` 🎵')] })
      .catch(() => {});
  });

  player.events.on('emptyChannel', (queue) => {
    textChannel(queue)
      ?.send({ embeds: [infoEmbed('الروم فضى، راح أطلع بعد دقيقة إذا ما رجع أحد 👋')] })
      .catch(() => {});
  });

  player.events.on('playerError', (queue, error) => {
    console.error('player error:', error);
    textChannel(queue)
      ?.send({ embeds: [errorEmbed('صار خطأ أثناء تشغيل الأغنية، راح أحاول أكمل اللي بعدها.')] })
      .catch(() => {});
  });

  player.events.on('error', (queue, error) => {
    console.error('queue error:', error);
  });
}
