type Props = {
  keywords: string[]
}

export function KeywordBadges({ keywords }: Props) {
  return (
    <ul className="flex flex-wrap gap-2">
      {keywords.map((keyword) => (
        <li
          key={keyword}
          className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700 ring-1 ring-indigo-200"
        >
          {keyword}
        </li>
      ))}
    </ul>
  )
}
