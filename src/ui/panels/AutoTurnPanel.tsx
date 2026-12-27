import type { DeepPartial, Settings } from "@/core/settings";
import { t } from "@/core/i18n";
import { Toggle } from "@/ui/components";
import type { PageProps } from "../pages/shared";

/** 自动翻页与媒体播放设置：翻页开关 + 媒体偏好开关。 */
export function AutoTurnPanel({ controller, state }: Pick<PageProps, "controller" | "state">) {
  const { autoTurn, video } = state.settings;
  const save = (patch: DeepPartial<Settings>) => controller.saveSettings(patch);

  return (
    <>
      <Toggle
        checked={autoTurn.enabled}
        onChange={(enabled) => save({ autoTurn: { enabled } })}
        label={t("autoTurnPanel.enable")}
      />
      <Toggle
        checked={autoTurn.waitVideoEnd}
        onChange={(waitVideoEnd) => save({ autoTurn: { waitVideoEnd } })}
        label={t("autoTurnPanel.waitMedia")}
      />
      <Toggle
        checked={autoTurn.stopOnUnanswered}
        onChange={(stopOnUnanswered) => save({ autoTurn: { stopOnUnanswered } })}
        label={t("autoTurnPanel.stopUnanswered")}
      />
      <Toggle
        checked={autoTurn.resumeOnReload}
        onChange={(resumeOnReload) => save({ autoTurn: { resumeOnReload } })}
        label={t("autoTurnPanel.resumeOnReload")}
      />

      <Toggle
        checked={autoTurn.readingAuto}
        onChange={(readingAuto) => save({ autoTurn: { readingAuto } })}
        label={t("autoTurnPanel.readingAuto")}
      />

      <div class="sh-subhead">{t("autoTurnPanel.mediaSection")}</div>
      <Toggle
        checked={video.defaultMuted}
        onChange={(defaultMuted) => save({ video: { defaultMuted } })}
        label={t("autoTurnPanel.muted")}
      />
      <Toggle
        checked={video.resumeOnPause}
        onChange={(resumeOnPause) => save({ video: { resumeOnPause } })}
        label={t("autoTurnPanel.resumeOnPause")}
      />
    </>
  );
}
