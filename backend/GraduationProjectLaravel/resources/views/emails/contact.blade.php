{{-- The contact form's message, with the sender's own words kept as they wrote
     them: dir="auto" so an Arabic message reads the right way round. --}}
<p><strong>{{ $senderName }}</strong> &lt;{{ $senderEmail }}&gt;</p>
<p><strong>Subject:</strong> <span dir="auto">{{ $subjectLine }}</span></p>
<p dir="auto" style="unicode-bidi: isolate;">{{ $bodyText }}</p>
