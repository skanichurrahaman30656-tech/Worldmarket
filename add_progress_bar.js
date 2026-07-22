const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const oldCode = `                {imageFiles.map((file, i) => (
                  <div key={i} className="aspect-square border-2 border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50 overflow-hidden relative">
                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setImageFiles(imageFiles.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"><X className="w-3 h-3"/></button>
                  </div>
                ))}
              </div>
            </div>`;
            
const newCode = `                {imageFiles.map((file, i) => (
                  <div key={i} className="aspect-square border-2 border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50 overflow-hidden relative">
                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setImageFiles(imageFiles.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"><X className="w-3 h-3"/></button>
                  </div>
                ))}
              </div>
              {uploadProgress > 0 && (
                <div className="w-full bg-slate-200 rounded-full h-2.5 mt-4">
                  <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: \`\${uploadProgress}%\` }}></div>
                </div>
              )}
            </div>`;

if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  fs.writeFileSync('app/page.tsx', content);
  console.log('Added progress bar');
} else {
  console.log('Could not find code to replace');
}
