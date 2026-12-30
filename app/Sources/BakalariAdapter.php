<?php

namespace App\Sources;

use Carbon\Carbon;
use RuntimeException;

class BakalariAdapter extends SourceAdapter
{
    public function key(): string
    {
        return 'bakalari';
    }

    public function fetch(): array
    {
        //TODO: prepsat bez carbonu asi abychom nebyli dependent na tom, protoze to asi neni uplne potreba nejake zazraky s tim nedelam
        $date = Carbon::today()->format("Ymd");

        //$url = "https://znamky.spseiostrava.cz/if/2/substitutions/public/20261222";
        //$url = "https://znamky.spseiostrava.cz/if/2/substitutions/public/$date";
        $decoded = $this->http()
            ->withBasicAuth(config('services.bakalari.username'), config('services.bakalari.password'))
            ->acceptJson()
            ->get("https://znamky.spseiostrava.cz/if/2/substitutions/public/20261222")
            ->throw()
            ->json();

        if (!is_array($decoded['ChangesForClasses'] ?? null)) {
            throw new RuntimeException('Neočekávaná struktura odpovědi z Bakalářů.');
        }

        $classes = $decoded['ChangesForClasses'];
        $rows = [];

        foreach ($classes as $classEntry) {
            $className = $this->emptyToNull($classEntry['Class']['Abbrev'] ?? null);
            if ($className === null) {
                continue;
            }
            foreach ($classEntry['ChangedLessons'] ?? [] as $lesson) {
                $rows[] = $this->mapLesson($className, $lesson, false);
            }
            foreach ($classEntry['CancelledLessons'] ?? [] as $lesson) {
                $rows[] = $this->mapLesson($className, $lesson, true);
            }
        }


        usort($rows, function (array $a, array $b): int {
            return [$a['class'], $a['hour'], $a['cancelled'] ? 0 : 1]
                <=> [$b['class'], $b['hour'], $b['cancelled'] ? 0 : 1];
        });

        return [
            'date' => $date,
            'rows' => $rows,
        ];
    }

    private function mapLesson(string $className, array $lesson, bool $cancelled): array
    {
        $chg1 = trim((string) ($lesson['ChgType1'] ?? ''));
        $chg2 = trim((string) ($lesson['ChgType2'] ?? ''));
        $change = trim($chg1 . ($chg2 !== '' ? ' ' . $chg2 : ''));

        return [
            'class' => $className,
            'hour' => (int) ($lesson['Hour'] ?? 0),
            'subject' => $this->emptyToNull($lesson['Subject'] ?? null),
            'change' => $change !== '' ? $change : null,
            'teacher' => $this->emptyToNull($lesson['Teacher'] ?? null),
            'room' => $this->emptyToNull($lesson['Room'] ?? null),
            'group' => $this->emptyToNull($lesson['Group'] ?? null),
            'cancelled' => $cancelled,
        ];
    }

    private function emptyToNull(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        $trimmed = trim($value);
        return $trimmed === '' ? null : $trimmed;
    }
}
