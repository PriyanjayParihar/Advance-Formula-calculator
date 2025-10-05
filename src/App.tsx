import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { FormulaForm } from "./components/FormulaForm";
import { ResultCard } from "./components/ResultCard";
import { AdminPanel } from "./components/AdminPanel";
import { AssumptionsDialog } from "./components/AssumptionsDialog";
import { getFormulas, saveFormulas, resetFormulas } from "./constants/formulas";
import { getAssumptions, saveAssumptions, resetAssumptions } from "./constants/defaults";
import { calculateFormula } from "./utils/mathEvaluator";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";

export default function App() {
  const [formulas, setFormulas] = useState([]);
  const [selectedFormula, setSelectedFormula] = useState(null);
  const [result, setResult] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const [assumptions, setAssumptions] = useState({});

  // Load formulas and assumptions on mount
  useEffect(() => {
    const loadedFormulas = getFormulas();
    const loadedAssumptions = getAssumptions();
    setFormulas(loadedFormulas);
    setAssumptions(loadedAssumptions);
    if (loadedFormulas.length > 0) {
      setSelectedFormula(loadedFormulas[0]);
    }
  }, []);

  const handleSelectFormula = (formula) => {
    setSelectedFormula(formula);
    setResult(null);
  };

  const handleCalculate = (inputs) => {
    if (!selectedFormula) return;

    const calculationResult = calculateFormula(selectedFormula.formula, inputs);
    setResult(calculationResult);

    if (calculationResult.success) {
      toast.success("Calculation completed successfully");
    } else {
      toast.error("Calculation failed: " + calculationResult.error);
    }
  };

  const handleSaveFormulas = (updatedFormulas) => {
    setFormulas(updatedFormulas);
    saveFormulas(updatedFormulas);
    
    // Update selected formula if it was edited
    if (selectedFormula) {
      const updated = updatedFormulas.find(f => f.id === selectedFormula.id);
      if (updated) {
        setSelectedFormula(updated);
      } else if (updatedFormulas.length > 0) {
        setSelectedFormula(updatedFormulas[0]);
      } else {
        setSelectedFormula(null);
      }
    }
  };

  const handleResetFormulas = () => {
    const defaultFormulas = resetFormulas();
    setFormulas(defaultFormulas);
    if (defaultFormulas.length > 0) {
      setSelectedFormula(defaultFormulas[0]);
    }
    setResult(null);
    return defaultFormulas;
  };

  const handleSaveAssumptions = (updatedAssumptions) => {
    setAssumptions(updatedAssumptions);
    saveAssumptions(updatedAssumptions);
  };

  const handleResetAssumptions = () => {
    const defaultAssumptions = resetAssumptions();
    setAssumptions(defaultAssumptions);
    return defaultAssumptions;
  };

  const handleExport = (exportData) => {
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `calculation_${new Date().toISOString()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success("Calculation exported successfully");
  };

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <Sidebar
        formulas={formulas}
        selectedFormula={selectedFormula}
        onSelectFormula={handleSelectFormula}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenAssumptions={() => setAssumptionsOpen(true)}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-8 space-y-6">
          <div>
            <h1>Thermodynamic Formula Calculator</h1>
            <p className="text-muted-foreground mt-2">
              Calculate thermodynamic parameters for Solar Energy-Based Binary Vapor Power Cycle (SSBVP)
            </p>
          </div>

          {selectedFormula ? (
            <>
              <FormulaForm
                formula={selectedFormula}
                onCalculate={handleCalculate}
              />

              {result && (
                <ResultCard
                  formula={selectedFormula}
                  inputs={result.inputs || {}}
                  result={result}
                  onExport={handleExport}
                />
              )}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No formulas available. Please add formulas in the Admin Panel.
            </div>
          )}
        </div>
      </div>

      <AdminPanel
        open={adminOpen}
        onOpenChange={setAdminOpen}
        formulas={formulas}
        onSave={handleSaveFormulas}
        onReset={handleResetFormulas}
      />

      <AssumptionsDialog
        open={assumptionsOpen}
        onOpenChange={setAssumptionsOpen}
        assumptions={assumptions}
        onSave={handleSaveAssumptions}
        onReset={handleResetAssumptions}
      />

      <Toaster />
    </div>
  );
}
