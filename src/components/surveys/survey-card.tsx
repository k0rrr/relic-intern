import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatHours, placeName, surveyQuestion } from '@/lib/domain';
import { cn } from '@/lib/utils';
import type { Survey } from '@/types';
import { SurveyMark } from './survey-mark';

interface SurveyCardProps {
  survey: Survey;
  answered: boolean;
  /** 初回の回答ならチケットは要らない */
  isFree: boolean;
  className?: string;
}

/** 住民に見せる調査。回答画面へつなぐ */
export function SurveyCard({ survey, answered, isFree, className }: SurveyCardProps) {
  return (
    <div className={cn('flex flex-col gap-3 bg-card p-4', className)}>
      <div className="flex gap-3">
        <SurveyMark category={survey.category} className="h-12 shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">
            {placeName(survey)}　{formatHours(survey)}
          </p>
          <p className="line-clamp-2 font-bold leading-snug">{surveyQuestion(survey)}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1 text-xs font-bold">
          {answered ? '回答済み' : isFree ? 'チケット不要' : <><Ticket className="size-4" />1枚</>}
          {!answered && <span className="font-normal text-muted-foreground">・50円引きつき</span>}
        </p>
        <Button asChild size="sm" variant={answered ? 'outline' : 'default'}>
          <Link to={`/surveys/${survey.id}`}>{answered ? '内容を見る' : '答える'}</Link>
        </Button>
      </div>
    </div>
  );
}
