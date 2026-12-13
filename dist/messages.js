export const messages={
 empty:['ترجمة فارغة|Empty translation','أضف نصًا عربيًا لهذا الموضع.|Add a translation here.'],
 missing:['مفتاح أو سطر مفقود|Missing key or line','أضف الترجمة المقابلة للنص الأصلي.|Add the missing entry to the translation.'],
 missingVar:['متغيّر مفقود|Missing variable','أعد إدراج المتغيّر بنفس الاسم والأقواس.|Restore the exact variable, including its delimiters.'],
 extraVar:['متغيّر إضافي|Extra variable','تحقّق أن التطبيق يمرّر قيمة لهذا المتغيّر.|Check that your app provides this value.'],
 order:['تغيّر ترتيب المتغيّرات|Placeholder order changed','راجع ترتيب %s و%d قبل عرض النص.|Restore positional placeholder order.'],
 tags:['اختلاف في الوسوم|Markup changed','راجع وسوم الفتح والإغلاق في النصين.|Compare opening and closing tags.'],
 extra:['مفتاح إضافي|Additional key','لا يوجد مفتاح مقابل في الملف الأصلي. تأكد من حاجتك إليه.|No source key was found. Verify this entry is needed.'],
 type:['قيمة غير نصية|Non-text value','تعذّر فحص القيمة كنص. راجع نوعها في الملفين.|This value could not be compared as text. Check both files.'],
 numbers:['رقم تغيّر أو اختفى|Number changed or missing','قارن المبلغ أو العدد بالأصل. قد يكون الاختلاف مقصودًا.|Compare the number with the source. It may be intentional.'],
 noun:['راجع صيغة العدد|Review the noun form','اقتراح مبني على العدد والسياق البسيط. راجع الإعراب قبل التعديل.|Suggested for this count. Verify the grammatical case in context.'],
 plural:['صيغ عدد غير معرّفة|Undefined plural forms','تحقّق من الصيغ التالية. قد يستخدم التطبيق صيغة بديلة.|Check these suffixes. Your runtime may use a fallback.'],
 latin:['نص إنجليزي محتمل|Possibly untranslated','راجع النص إن لم يكن اسم منتج أو مصطلحًا مقصودًا.|Check whether this is a brand or intentionally untranslated.'],
 encoding:['ترميز غير سليم محتمل|Possible encoding damage','أعد فتح الملف الأصلي بترميز UTF-8.|Check that your source files use UTF-8.'],
 direction:['علامة اتجاه خاصة|Directional formatting','تحقّق من الحاجة إلى علامات اتجاه النص داخل السطر.|Review embedded direction controls.'],
 hidden:['حرف غير مرئي|Invisible character','راجع المسافات ذات العرض الصفري وعلامات الترميز الداخلية.|Review zero-width spaces or embedded byte order marks.'],
 braces:['راجع أقواس المتغيّر|Review variable braces','قد يكون أحد الأقواس ناقصًا أو التنسيق غير مدعوم.|Check for broken braces or unsupported interpolation.'],
 punct:['علامة ترقيم عربية|Arabic punctuation','راجع الفاصلة أو علامة الاستفهام والمسافة قبلها.|Review punctuation and spacing after Arabic letters.']
}
export const problems={
 invalid:'صيغة JSON غير صالحة. تحقّق من علامات الاقتباس والفواصل والأقواس.|Invalid JSON. Check quotes, commas and brackets.',
 large:'الحد ٥١٢ كيلوبايت و٥٠٠٠ قيمة لكل ملف، وطول المسار ٢٠٤٨ حرفًا.|Limit per file: 512 KB, 5000 entries, and 2048 characters per path.',
 blank:'أدخل الترجمة العربية أولًا أو اختر مثالًا.|Enter a translation or try an example.',
 object:'يجب أن يبدأ ملف JSON بكائن مفاتيح وقيم بين { }.|Use a JSON object with keys and values inside { }.',
 duplicate:'مفتاح مكرر في نفس الكائن. غيّر أحد الاسمين.|Duplicate key in one object. Rename one of the entries.',
 deep:'يتجاوز تداخل الملف الحد المسموح وهو ٣٢ مستوى.|File exceeds the nesting limit of 32 levels.',
 read:'تعذّر قراءة الملف. اختر ملفًا نصيًا بترميز UTF-8.|Could not read this file. Choose a UTF-8 text file.'
}
export const examples={
 text:['Hello, {{name}}!\nYou have 2 messages\nSave changes\nHow can we help you?', 'مرحبًا بك!\nلديك 2 رسائل\nSave changes\nكيف يمكننا مساعدتك؟'],
 json:[JSON.stringify({welcome:'Hello {{name}}', inbox_one:'One message',inbox_other:'{{count}} messages',save:'Save',exit:'Exit'},null,2),JSON.stringify({welcome:'أهلًا',inbox_one:'رسالة واحدة',inbox_other:'{{count}} رسالة',save:''},null,2)]
}
