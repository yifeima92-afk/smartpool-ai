                                                                                    

                           
             
              
                         
               
                   
                   
                  
                      
                       
 

                         
                                      
                                            
                                
 

function browserStore(kind                                   )                {
  return {
    getItem: key => window[kind].getItem(key),
    setItem: (key, value) => window[kind].setItem(key, value),
    removeItem: key => window[kind].removeItem(key)
  };
}

export const browserDocuments = browserStore('localStorage');
export const browserSession = browserStore('sessionStorage');

export function readDocument                             (key        , fallback    = {}     )    {
  try {
    const raw = browserDocuments.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw)            ) ?? fallback;
  } catch {
    return fallback;
  }
}

const methods                      = new Set(['supplier', 'courier', 'pickup', 'batch', 'urgent']);

function isCartLine(value         )                    {
  if (typeof value !== 'object' || value === null) return false;
  const line = value                     ;
  return typeof line.id === 'string' &&
    typeof line.qty === 'number' && Number.isSafeInteger(line.qty) && line.qty > 0 &&
    typeof line.method === 'string' && methods.has(line.method) &&
    typeof line.area === 'string' && typeof line.locality === 'string' &&
    typeof line.postcode === 'string' &&
    (line.street === undefined || typeof line.street === 'string') &&
    (line.splitRound === undefined || typeof line.splitRound === 'string') &&
    (line.useVoucher === undefined || typeof line.useVoucher === 'boolean');
}

export function readCart(key        )             {
  const saved = readDocument         (key, []);
  return Array.isArray(saved) ? saved.filter(isCartLine) : [];
}

export function writeCart(key        , lines            )       {
  try {
    if (lines.length) browserDocuments.setItem(key, JSON.stringify(lines));
    else browserDocuments.removeItem(key);
  } catch {
    // The current cart remains available in memory if browser storage is full or blocked.
  }
}
