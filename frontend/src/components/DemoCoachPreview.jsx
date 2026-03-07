import { useState } from 'react';
import { coachService } from '../services/coachService';
import { unwrapApiPayload } from '../services/api';
import TigerMascot from './TigerMascot';
import { scoreLevelToTigerLevel } from '../lib/mascot/registry';

const DemoCoachPreview = ({ scoreResult }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const runDemoCoach = async () => {
    try {
      setLoading(true);
      const response = await coachService.demo({
        score_total: scoreResult?.score_total || 50,
        level_name: scoreResult?.level_name || 'Saver',
        cashflow_rate: scoreResult?.metrics?.cashflow_rate || 0,
        savings_months: 1,
        debt_ratio: 0.2,
        top_categories: [
          { category: 'restaurants', percent: 20 },
          { category: 'loisirs', percent: 12 },
        ],
      });
      setReport(unwrapApiPayload(response));
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="health-advice">
      <button className="btn-add-goal" onClick={runDemoCoach} disabled={loading}>
        {loading ? 'Le Tiger Coach reflechit...' : 'Obtenir les conseils du Tiger Coach'}
      </button>
      {report?.report && (
        <div>
          <TigerMascot level={scoreLevelToTigerLevel(scoreResult?.level_name || 'Saver')} emotion={report.report.tiger_emotion} size="sm" />
          <p>{report.report.summary}</p>
          <ul>
            {report.report.top_actions.slice(0, 3).map((item, idx) => <li key={idx}>{item.title}</li>)}
          </ul>
          <p><em>{report.report.tiger_line}</em></p>
          <p><strong>Creez un compte pour un coaching complet et personnalise.</strong></p>
        </div>
      )}
    </div>
  );
};

export default DemoCoachPreview;
