import TigerMascot from './TigerMascot';
import { resolveTigerEmotion } from '../lib/mascot/emotionResolver';
import { scoreLevelToTigerLevel } from '../lib/mascot/registry';

const DemoMascotPreview = ({ scoreResult }) => {
  const level = scoreLevelToTigerLevel(scoreResult?.level_name || 'saver');
  const emotion = resolveTigerEmotion({
    is_demo: true,
    score_change: scoreResult?.metrics?.cashflow_rate > 0 ? 1 : 0,
  });

  return (
    <div className="demo-mascot-preview">
      <TigerMascot level={level} emotion={emotion} size="lg" />
      <p className="demo-mascot-caption">
        Tigre {level} - score {scoreResult?.score_total || 0}/100
      </p>
    </div>
  );
};

export default DemoMascotPreview;
