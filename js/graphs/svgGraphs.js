// ============================================
// SVG Graph Generators
// ============================================

const GRAPH_COLORS = {
    svgBg:       '#0d0d0d',
    gridStroke:  'rgba(255,255,255,0.07)',
    axisStroke:  'rgba(255,255,255,0.20)',
    barFill:     '#E61919',
    lineStroke:  '#E61919',
    areaFill:    'rgba(230,25,25,0.18)',
    dotFill:     '#FFD700',
    dotStroke:   '#E61919',
    labelFill:   '#FFFFFF',
    tickFill:    'rgba(255,255,255,0.48)',
    fontFamily:  "'Share Tech Mono', monospace",
    fontSize:    '11',
    piePass:     '#E61919',
    pieFail:     'rgba(255,255,255,0.09)',
    highlight:   '#FFD700',
};

/**
 * Create SVG namespace element
 */
function createSVGElement(tag, attrs = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });
    return element;
}

/**
 * Clear SVG content
 */
function clearSVG(svgElement) {
    while (svgElement.firstChild) {
        svgElement.removeChild(svgElement.firstChild);
    }
}

/**
 * Generate XP Over Time Line Graph
 */
export function generateXPOverTimeGraph(transactions, svgId) {
    const svg = document.getElementById(svgId);
    if (!svg || !transactions || transactions.length === 0) return;

    clearSVG(svg);

    const width = svg.clientWidth || 600;
    const height = svg.clientHeight || 300;
    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;

    // Sort transactions by date
    const sortedData = [...transactions]
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    // Calculate cumulative XP
    let cumulativeXP = 0;
    const dataPoints = sortedData.map(t => {
        cumulativeXP += t.amount;
        return {
            date: new Date(t.createdAt),
            xp: cumulativeXP
        };
    });

    if (dataPoints.length === 0) return;

    // Get min/max values
    const maxXP = Math.max(...dataPoints.map(d => d.xp));
    const minDate = dataPoints[0].date;
    const maxDate = dataPoints[dataPoints.length - 1].date;
    const dateRange = maxDate - minDate || 1;

    // Create background
    svg.appendChild(createSVGElement('rect', {
        width,
        height,
        fill: GRAPH_COLORS.svgBg
    }));

    // Create grid lines
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (graphHeight / 5) * i;
        svg.appendChild(createSVGElement('line', {
            x1: padding.left,
            y1: y,
            x2: width - padding.right,
            y2: y,
            stroke: GRAPH_COLORS.gridStroke,
            'stroke-width': '1'
        }));

        // Y-axis labels
        const value = Math.round(maxXP * (1 - i / 5));
        const text = createSVGElement('text', {
            x: padding.left - 10,
            y: y + 5,
            'text-anchor': 'end',
            'font-size': GRAPH_COLORS.fontSize,
            fill: GRAPH_COLORS.tickFill,
            'font-family': GRAPH_COLORS.fontFamily
        });
        text.textContent = formatNumber(value);
        svg.appendChild(text);
    }

    // Create path for line graph
    let pathData = '';
    dataPoints.forEach((point, index) => {
        const x = padding.left + ((point.date - minDate) / dateRange) * graphWidth;
        const y = padding.top + graphHeight - (point.xp / maxXP) * graphHeight;

        if (index === 0) {
            pathData += `M ${x} ${y}`;
        } else {
            pathData += ` L ${x} ${y}`;
        }

        // Add dot
        svg.appendChild(createSVGElement('circle', {
            cx: x,
            cy: y,
            r: 4,
            fill: GRAPH_COLORS.dotFill,
            stroke: GRAPH_COLORS.dotStroke,
            'stroke-width': '2',
            'class': 'graph-dot'
        }));
    });

    // Add the line
    svg.appendChild(createSVGElement('path', {
        d: pathData,
        fill: 'none',
        stroke: GRAPH_COLORS.lineStroke,
        'stroke-width': '2.5',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
    }));

    // Add area fill
    if (pathData) {
        const areaPath = pathData +
            ` L ${padding.left + graphWidth} ${padding.top + graphHeight}` +
            ` L ${padding.left} ${padding.top + graphHeight} Z`;

        svg.insertBefore(createSVGElement('path', {
            d: areaPath,
            fill: GRAPH_COLORS.areaFill
        }), svg.firstChild.nextSibling);
    }

    // X-axis label
    const xAxisLabel = createSVGElement('text', {
        x: width / 2,
        y: height - 5,
        'text-anchor': 'middle',
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    xAxisLabel.textContent = 'Timeline';
    svg.appendChild(xAxisLabel);
}

/**
 * Generate Audit Ratio Donut Chart
 */
export function generateAuditRatioGraph(auditData, svgId) {
    const svg = document.getElementById(svgId);
    if (!svg || !auditData) return;

    clearSVG(svg);

    const width = svg.clientWidth || 600;
    const height = svg.clientHeight || 300;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;
    const innerRadius = radius * 0.6;

    const totalUp = auditData.totalUp || 0;
    const totalDown = auditData.totalDown || 0;
    const ratio = totalDown > 0 ? (totalUp / totalDown).toFixed(1) : totalUp;

    // Background
    svg.appendChild(createSVGElement('rect', {
        width,
        height,
        fill: GRAPH_COLORS.svgBg
    }));

    // Calculate angles
    const total = totalUp + totalDown;
    if (total === 0) {
        // No data circle
        svg.appendChild(createSVGElement('circle', {
            cx: centerX,
            cy: centerY,
            r: radius,
            fill: 'none',
            stroke: GRAPH_COLORS.gridStroke,
            'stroke-width': radius - innerRadius
        }));
        return;
    }

    const upAngle = (totalUp / total) * 360;

    // Create arcs
    const upArc = describeArc(centerX, centerY, radius, innerRadius, 0, upAngle);
    const downArc = describeArc(centerX, centerY, radius, innerRadius, upAngle, 360);

    // Up audits
    svg.appendChild(createSVGElement('path', {
        d: upArc,
        fill: GRAPH_COLORS.piePass
    }));

    // Down audits
    svg.appendChild(createSVGElement('path', {
        d: downArc,
        fill: GRAPH_COLORS.pieFail
    }));

    // Center text - ratio
    const ratioText = createSVGElement('text', {
        x: centerX,
        y: centerY - 10,
        'text-anchor': 'middle',
        'font-size': '36',
        'font-weight': 'bold',
        fill: GRAPH_COLORS.labelFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    ratioText.textContent = ratio;
    svg.appendChild(ratioText);

    const ratioLabel = createSVGElement('text', {
        x: centerX,
        y: centerY + 15,
        'text-anchor': 'middle',
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    ratioLabel.textContent = 'Audit Ratio';
    svg.appendChild(ratioLabel);

    // Legend
    const legendY = height - 40;

    // Up legend
    svg.appendChild(createSVGElement('rect', {
        x: centerX - 100,
        y: legendY,
        width: 15,
        height: 15,
        fill: GRAPH_COLORS.piePass
    }));
    const upText = createSVGElement('text', {
        x: centerX - 80,
        y: legendY + 12,
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    upText.textContent = `Done: ${formatNumber(totalUp)}`;
    svg.appendChild(upText);

    // Down legend
    svg.appendChild(createSVGElement('rect', {
        x: centerX + 20,
        y: legendY,
        width: 15,
        height: 15,
        fill: GRAPH_COLORS.pieFail,
        stroke: GRAPH_COLORS.axisStroke,
        'stroke-width': '1'
    }));
    const downText = createSVGElement('text', {
        x: centerX + 40,
        y: legendY + 12,
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    downText.textContent = `Received: ${formatNumber(totalDown)}`;
    svg.appendChild(downText);
}

/**
 * Generate XP by Project Bar Chart
 */
export function generateXPByProjectGraph(transactions, svgId) {
    const svg = document.getElementById(svgId);
    if (!svg || !transactions || transactions.length === 0) return;

    clearSVG(svg);

    const width = svg.clientWidth || 600;
    const height = svg.clientHeight || 300;
    const padding = { top: 20, right: 20, bottom: 80, left: 60 };
    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;

    // Group XP by project
    const projectXP = {};
    transactions.forEach(t => {
        const projectName = t.object?.name || t.path?.split('/').pop() || 'Unknown';
        projectXP[projectName] = (projectXP[projectName] || 0) + t.amount;
    });

    // Get top 10 projects
    const topProjects = Object.entries(projectXP)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    if (topProjects.length === 0) return;

    const maxXP = Math.max(...topProjects.map(p => p[1]));
    const barWidth = graphWidth / topProjects.length - 10;

    // Background
    svg.appendChild(createSVGElement('rect', {
        width,
        height,
        fill: GRAPH_COLORS.svgBg
    }));

    // Grid lines
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (graphHeight / 5) * i;
        svg.appendChild(createSVGElement('line', {
            x1: padding.left,
            y1: y,
            x2: width - padding.right,
            y2: y,
            stroke: GRAPH_COLORS.gridStroke,
            'stroke-width': '1'
        }));
    }

    // Draw bars
    topProjects.forEach(([name, xp], index) => {
        const barHeight = (xp / maxXP) * graphHeight;
        const x = padding.left + index * (barWidth + 10);
        const y = padding.top + graphHeight - barHeight;

        // Bar
        svg.appendChild(createSVGElement('rect', {
            x,
            y,
            width: barWidth,
            height: barHeight,
            fill: GRAPH_COLORS.barFill,
            rx: 2
        }));

        // Value label on top
        const valueText = createSVGElement('text', {
            x: x + barWidth / 2,
            y: y - 5,
            'text-anchor': 'middle',
            'font-size': GRAPH_COLORS.fontSize,
            fill: GRAPH_COLORS.labelFill,
            'font-family': GRAPH_COLORS.fontFamily
        });
        valueText.textContent = formatNumber(xp);
        svg.appendChild(valueText);

        // Project name (rotated)
        const nameText = createSVGElement('text', {
            x: x + barWidth / 2,
            y: height - padding.bottom + 15,
            'text-anchor': 'start',
            'font-size': GRAPH_COLORS.fontSize,
            fill: GRAPH_COLORS.tickFill,
            'font-family': GRAPH_COLORS.fontFamily,
            transform: `rotate(45, ${x + barWidth / 2}, ${height - padding.bottom + 15})`
        });
        nameText.textContent = truncateText(name, 15);
        svg.appendChild(nameText);
    });

    // Y-axis
    svg.appendChild(createSVGElement('line', {
        x1: padding.left,
        y1: padding.top,
        x2: padding.left,
        y2: height - padding.bottom,
        stroke: GRAPH_COLORS.axisStroke,
        'stroke-width': '1'
    }));
}

/**
 * Generate Pass/Fail Ratio Pie Chart
 */
export function generatePassFailGraph(results, svgId) {
    const svg = document.getElementById(svgId);
    if (!svg || !results || results.length === 0) return;

    clearSVG(svg);

    const width = svg.clientWidth || 600;
    const height = svg.clientHeight || 300;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;

    // Count pass/fail
    const pass = results.filter(r => r.grade >= 1).length;
    const fail = results.filter(r => r.grade < 1).length;
    const total = pass + fail;

    // Background
    svg.appendChild(createSVGElement('rect', {
        width,
        height,
        fill: GRAPH_COLORS.svgBg
    }));

    if (total === 0) return;

    const passAngle = (pass / total) * 360;

    // Pass slice
    const passSlice = describeSlice(centerX, centerY, radius, 0, passAngle);
    svg.appendChild(createSVGElement('path', {
        d: passSlice,
        fill: GRAPH_COLORS.piePass
    }));

    // Fail slice
    const failSlice = describeSlice(centerX, centerY, radius, passAngle, 360);
    svg.appendChild(createSVGElement('path', {
        d: failSlice,
        fill: GRAPH_COLORS.pieFail
    }));

    // Center statistics
    const percentage = ((pass / total) * 100).toFixed(1);
    const percentText = createSVGElement('text', {
        x: centerX,
        y: centerY - 10,
        'text-anchor': 'middle',
        'font-size': '32',
        'font-weight': 'bold',
        fill: GRAPH_COLORS.highlight,
        'font-family': GRAPH_COLORS.fontFamily
    });
    percentText.textContent = `${percentage}%`;
    svg.appendChild(percentText);

    const labelText = createSVGElement('text', {
        x: centerX,
        y: centerY + 15,
        'text-anchor': 'middle',
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    labelText.textContent = 'Success Rate';
    svg.appendChild(labelText);

    // Legend
    const legendY = height - 40;

    // Pass legend
    svg.appendChild(createSVGElement('rect', {
        x: centerX - 100,
        y: legendY,
        width: 15,
        height: 15,
        fill: GRAPH_COLORS.piePass
    }));
    const passText = createSVGElement('text', {
        x: centerX - 80,
        y: legendY + 12,
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    passText.textContent = `Pass: ${pass}`;
    svg.appendChild(passText);

    // Fail legend
    svg.appendChild(createSVGElement('rect', {
        x: centerX + 20,
        y: legendY,
        width: 15,
        height: 15,
        fill: GRAPH_COLORS.pieFail,
        stroke: GRAPH_COLORS.axisStroke,
        'stroke-width': '1'
    }));
    const failText = createSVGElement('text', {
        x: centerX + 40,
        y: legendY + 12,
        'font-size': GRAPH_COLORS.fontSize,
        fill: GRAPH_COLORS.tickFill,
        'font-family': GRAPH_COLORS.fontFamily
    });
    failText.textContent = `Fail: ${fail}`;
    svg.appendChild(failText);
}

// ============================================
// Helper Functions
// ============================================

/**
 * Describe an arc for donut chart
 */
function describeArc(x, y, outerRadius, innerRadius, startAngle, endAngle) {
    const start = polarToCartesian(x, y, outerRadius, endAngle);
    const end = polarToCartesian(x, y, outerRadius, startAngle);
    const innerStart = polarToCartesian(x, y, innerRadius, endAngle);
    const innerEnd = polarToCartesian(x, y, innerRadius, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return `M ${start.x} ${start.y} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${end.x} ${end.y} L ${innerEnd.x} ${innerEnd.y} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${innerStart.x} ${innerStart.y} Z`;
}

/**
 * Describe a slice for pie chart
 */
function describeSlice(x, y, radius, startAngle, endAngle) {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return `M ${x} ${y} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

/**
 * Convert polar coordinates to cartesian
 */
function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
    };
}

/**
 * Format large numbers
 */
function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(2) + ' MB';
    if (num >= 1000) return (num / 1000).toFixed(1) + ' kB';
    return num.toString() + ' B';
}

/**
 * Truncate text
 */
function truncateText(text, maxLength) {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}
