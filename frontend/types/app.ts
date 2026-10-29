export interface Field {
  id?: number;
  name: string;
  code: string;
  field_type: 
    | 'text' 
    | 'textarea' 
    | 'number' 
    | 'date' 
    | 'time' 
    | 'datetime' 
    | 'checkbox' 
    | 'radio' 
    | 'select' 
    | 'file' 
    | 'created_at' 
    | 'updated_at' 
    | 'created_by' 
    | 'updated_by';
  options?: string[]; // ‘I‘ðŽˆ—p (—á: ['sample1', 'sample2'])
}

export interface AppData {
  id?: number;
  name: string;
  description?: string;
  fields: Field[];
  created_at?: string;
}

export interface RecordData {
  id: number;
  app_id: number;
  values: Record<string, any>;
  created_at: string;
}