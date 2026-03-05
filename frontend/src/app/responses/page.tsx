"use client";

import { useEffect, useState, Suspense } from 'react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { useSearchParams } from 'next/navigation';
import { BACKEND } from '@/config';

function EventResponsesContent() {
    const [masterResponse, setMasterResponse] = useState<any>();
    const [responses, setResponses] = useState<any[]>([]);
    const searchParams = useSearchParams();
    const eventName = searchParams.get('eventName');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!eventName) {
            console.error("eventName not found in URL");
            setLoading(false);
            return;
        }

        const fetchResponses = () => {
            fetch(`${BACKEND}/api/getEventResponses?eventName=${encodeURIComponent(eventName)}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(data => {
                        throw new Error(data.error || "Unknown error");
                    });
                }
                return response.json();
            })
            .then(data => {
                let responseJsonArray = data.map((item: { responseJson: string; }) => JSON.parse(item.responseJson));
                let latestResponse = data.reduce((max: any, current: any) => 
                    new Date(current.lastUpdate) > new Date(max.lastUpdate) ? current : max 
                );
                setResponses(responseJsonArray);
                setMasterResponse(latestResponse);
            })
            .catch(error => {
                console.error("Error fetching event details:", error);
                alert("Failed to fetch responses: " + error.message);
            })
            .finally(() => {
                setLoading(false);
            });
        };

        fetchResponses();
    }, [eventName]);

    // Export to CSV function
    const exportToCSV = () => {
        if (responses.length === 0) return;
        
        const headers = Object.keys(responses[0]);
        const rows = responses.map(response => Object.values(response));

        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(row => row.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${eventName}_responses.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Export to Excel function
    const exportToExcel = async () => {
        if (responses.length === 0) return;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Responses");

        // Add headers
        worksheet.columns = Object.keys(responses[0]).map(key => ({
            header: key,
            key
        }));

        // Add data rows
        responses.forEach(response => {
            worksheet.addRow(response);
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { 
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" 
        });
        saveAs(blob, `${eventName}_responses.xlsx`);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-lg">Loading responses...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="container mx-auto px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                # Responses for Event: {eventName}
                            </h1>
                            
                            <div className="flex gap-4">
                                <button
                                    onClick={exportToCSV}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                                    disabled={responses.length === 0}
                                >
                                    Export CSV
                                </button>
                                <button
                                    onClick={exportToExcel}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                                    disabled={responses.length === 0}
                                >
                                    Export Excel
                                </button>
                            </div>
                        </div>

                        {responses.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">No responses found for this event.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
                                    <thead>
                                        <tr className="bg-gray-50 dark:bg-gray-700">
                                            {Object.keys(responses[0]).map((key) => (
                                                <th key={key} className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left font-semibold text-gray-900 dark:text-white">
                                                    |{key}|
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {responses.map((response, index) => (
                                            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                {Object.keys(response).map((key) => (
                                                    <td key={key} className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-gray-700 dark:text-gray-300">
                                                        |{(response[key] as string) || 'N/A'}|
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function EventResponses() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center min-h-screen">Loading...</div>}>
            <EventResponsesContent />
        </Suspense>
    );
}
